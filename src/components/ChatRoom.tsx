import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { Message, Gift } from '../types';
import { GiftPicker } from './GiftPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Gift as GiftIcon, Send, ArrowLeft, Mic, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React from 'react';

export function ChatRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [showGifts, setShowGifts] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [userCoins, setUserCoins] = useState(1000); // Mock coins for now

  useEffect(() => {
    if (!id) return;
    const path = `rooms/${id}/messages`;
    const q = query(collection(db, 'rooms', id, 'messages'), orderBy('timestamp', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
    return () => unsubscribe();
  }, [id]);

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || !id || !auth.currentUser) return;

    const path = `rooms/${id}/messages`;
    try {
      await addDoc(collection(db, 'rooms', id, 'messages'), {
        roomId: id,
        senderId: auth.currentUser.uid,
        senderName: auth.currentUser.displayName,
        senderPhoto: auth.currentUser.photoURL,
        text: inputText,
        timestamp: serverTimestamp(),
        type: 'text'
      });
      setInputText('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const sendGift = async (gift: Gift) => {
    if (!id || !auth.currentUser || userCoins < gift.price) return;

    const path = `rooms/${id}/messages`;
    try {
      await addDoc(collection(db, 'rooms', id, 'messages'), {
        roomId: id,
        senderId: auth.currentUser.uid,
        senderName: auth.currentUser.displayName,
        senderPhoto: auth.currentUser.photoURL,
        text: `sent a ${gift.name} ${gift.icon}`,
        timestamp: serverTimestamp(),
        type: 'gift',
        giftId: gift.id
      });

      // Deduct coins from user
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, {
        coins: increment(-gift.price)
      });

      setShowGifts(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 max-w-md mx-auto relative">
      {/* Header */}
      <div className="p-4 bg-white border-b flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => navigate('/rooms')} className="p-1 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h3 className="font-bold text-lg">Room {id}</h3>
          <p className="text-xs text-green-500 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            128 members online
          </p>
        </div>
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`p-2 rounded-full transition-colors ${isMuted ? 'bg-gray-100 text-gray-500' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'}`}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((msg) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={msg.id}
              className={`flex gap-2 ${msg.senderId === auth.currentUser?.uid ? 'flex-row-reverse' : ''}`}
            >
              <img src={msg.senderPhoto} className="w-8 h-8 rounded-full shadow-sm" referrerPolicy="no-referrer" />
              <div className={`max-w-[75%] p-3 rounded-2xl shadow-sm ${
                msg.type === 'gift' 
                  ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 text-orange-800' 
                  : msg.senderId === auth.currentUser?.uid
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white rounded-tl-none'
              }`}>
                {msg.senderId !== auth.currentUser?.uid && (
                  <p className="text-[10px] font-bold opacity-70 mb-1 uppercase tracking-wider">{msg.senderName}</p>
                )}
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 bg-white border-t space-y-4">
        <div className="flex gap-2 items-center">
          <button 
            onClick={() => setShowGifts(!showGifts)}
            className={`p-2 rounded-full transition-colors ${showGifts ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:bg-gray-100'}`}
          >
            <GiftIcon className="w-6 h-6" />
          </button>
          <form onSubmit={sendMessage} className="flex-1 flex gap-2">
            <Input 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a message..." 
              className="rounded-full bg-gray-100 border-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            <Button type="submit" size="icon" className="rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200">
              <Send className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </div>

      {/* Gift Picker Overlay */}
      <AnimatePresence>
        {showGifts && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGifts(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm z-20"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute bottom-0 left-0 right-0 z-30"
            >
              <GiftPicker onSend={sendGift} userCoins={userCoins} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
