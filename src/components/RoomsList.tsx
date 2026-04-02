import { useState, useEffect } from 'react';
import { db, auth, signIn, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { Room } from '../types';
import { Link } from 'react-router-dom';
import { Plus, Users, MessageSquare, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'motion/react';

export function RoomsList() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const path = 'rooms';
    const q = query(collection(db, 'rooms'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Room));
      setRooms(roomsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
    return () => unsubscribe();
  }, []);

  const createRoom = async () => {
    if (!auth.currentUser) {
      await signIn();
      return;
    }

    const name = prompt('Enter Room Name:');
    if (!name) return;

    const path = 'rooms';
    try {
      await addDoc(collection(db, 'rooms'), {
        name,
        description: 'A new voice room',
        ownerId: auth.currentUser.uid,
        type: 'voice',
        membersCount: 0,
        tags: ['Social'],
        thumbnail: `https://picsum.photos/seed/${name}/400/300`,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const filteredRooms = rooms.filter(room => 
    room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Explore Rooms</h1>
        <Button onClick={createRoom} size="icon" className="rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200">
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for rooms or tags..." 
          className="pl-10 rounded-2xl bg-white border-gray-100 shadow-sm focus-visible:ring-indigo-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredRooms.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏠</div>
            <h3 className="text-lg font-semibold text-gray-900">No rooms found</h3>
            <p className="text-gray-500">Be the first to create a room!</p>
          </div>
        ) : (
          filteredRooms.map((room, idx) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link to={`/room/${room.id}`}>
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow group">
                  <div className="flex">
                    <div className="w-24 h-24 relative overflow-hidden">
                      <img 
                        src={room.thumbnail} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/20" />
                      <div className="absolute top-1 left-1">
                        <Badge variant="secondary" className="bg-white/90 text-[8px] px-1 py-0">
                          {room.type === 'voice' ? 'VOICE' : 'CHAT'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex-1 p-3 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900 line-clamp-1">{room.name}</h3>
                        <p className="text-xs text-gray-500 line-clamp-1 mb-2">{room.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {room.tags.map(tag => (
                            <span key={tag} className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">#{tag}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-indigo-600">
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <span className="text-[10px] font-bold">{room.membersCount}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />
                          <span className="text-[10px] font-bold">Active</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
