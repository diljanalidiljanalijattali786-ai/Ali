import { useState, useEffect } from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Room } from '../types';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Users, MessageSquare, TrendingUp, Gift, Trophy, Bell, ChevronRight } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

export function Home() {
  const [user, setUser] = useState<any>(null);
  const [trendingRooms, setTrendingRooms] = useState<Room[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
    });

    const path = 'rooms';
    const q = query(collection(db, 'rooms'), orderBy('membersCount', 'desc'), limit(3));
    const unsubRooms = onSnapshot(q, (snapshot) => {
      const rooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Room));
      setTrendingRooms(rooms);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => {
      unsubscribe();
      unsubRooms();
    };
  }, []);

  return (
    <div className="p-4 space-y-8 pb-24">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 border-2 border-indigo-100">
            <AvatarImage src={user?.photoURL} />
            <AvatarFallback>{user?.displayName?.[0] || 'S'}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Welcome back</p>
            <h2 className="font-bold text-gray-900">{user?.displayName || 'Guest User'}</h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 bg-white rounded-full shadow-sm border border-gray-50 text-gray-400 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className="relative overflow-hidden border-none bg-indigo-600 p-6 text-white shadow-2xl shadow-indigo-200">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              <span className="text-xs font-bold uppercase tracking-widest opacity-80">Daily Bonus</span>
            </div>
            <h1 className="text-3xl font-black leading-tight">Claim Your Daily<br />500 Coins!</h1>
            <Button className="bg-white text-indigo-600 hover:bg-indigo-50 font-bold rounded-xl px-8 h-12">
              Claim Now
            </Button>
          </div>
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 text-9xl opacity-10 select-none transform translate-x-1/4 translate-y-1/4">🪙</div>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: Gift, label: 'Gifts', color: 'bg-pink-50 text-pink-600' },
          { icon: Trophy, label: 'Ranks', color: 'bg-yellow-50 text-yellow-600' },
          { icon: TrendingUp, label: 'Trends', color: 'bg-green-50 text-green-600' },
        ].map((action) => (
          <div key={action.label} className="flex flex-col items-center gap-2">
            <div className={`p-4 rounded-3xl ${action.color} shadow-sm border border-white`}>
              <action.icon className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">{action.label}</span>
          </div>
        ))}
      </div>

      {/* Trending Rooms */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-gray-900 text-lg">Trending Rooms</h3>
          <Link to="/rooms" className="text-xs text-indigo-600 font-bold">See All</Link>
        </div>
        <div className="space-y-4">
          {trendingRooms.length === 0 ? (
            [1, 2].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded-3xl animate-pulse" />
            ))
          ) : (
            trendingRooms.map((room, idx) => (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link to={`/room/${room.id}`}>
                  <Card className="p-4 border-none shadow-sm hover:shadow-md transition-all flex items-center gap-4 group">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden relative">
                      <img src={room.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/10" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-gray-900">{room.name}</h4>
                        {idx === 0 && <Badge className="bg-red-100 text-red-600 text-[8px] px-1.5 py-0 border-none">HOT</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-gray-500">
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
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
