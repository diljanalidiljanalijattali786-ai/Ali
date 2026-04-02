import { useState, useEffect } from 'react';
import { auth, signIn, signOut, db, ensureUserProfile, handleFirestoreError, OperationType } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { User } from '../types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LogOut, Settings, Shield, Wallet, Gift, Users, ChevronRight, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        await ensureUserProfile(authUser);
        const path = `users/${authUser.uid}`;
        const userRef = doc(db, 'users', authUser.uid);
        const unsubUser = onSnapshot(userRef, (doc) => {
          if (doc.exists()) {
            setUser(doc.data() as User);
          }
          setLoading(false);
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, path);
        });
        return () => unsubUser();
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-full">Loading...</div>;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6">
        <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
          <Shield className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gray-900">Sign in to Sketchware</h2>
          <p className="text-gray-500">Join our community and start chatting with friends!</p>
        </div>
        <Button onClick={signIn} className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 rounded-2xl text-lg font-bold shadow-lg shadow-indigo-200">
          Sign In with Google
        </Button>
      </div>
    );
  }

  const menuItems = [
    { icon: Wallet, label: 'Wallet & Coins', color: 'text-yellow-600', bg: 'bg-yellow-50', value: `${user.coins} 🪙` },
    { icon: Gift, label: 'My Gifts', color: 'text-pink-600', bg: 'bg-pink-50', value: '42' },
    { icon: Users, label: 'Friends List', color: 'text-indigo-600', bg: 'bg-indigo-50', value: '156' },
    { icon: Star, label: 'VIP Membership', color: 'text-purple-600', bg: 'bg-purple-50', value: 'Level 12' },
  ];

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Profile Header */}
      <div className="relative">
        <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl" />
        <div className="px-6 -mt-12 text-center">
          <Avatar className="w-24 h-24 mx-auto border-4 border-white shadow-xl">
            <AvatarImage src={user.photoURL} />
            <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
          </Avatar>
          <div className="mt-4 space-y-1">
            <h2 className="text-2xl font-bold text-gray-900">{user.displayName}</h2>
            <p className="text-gray-500 text-sm">{user.bio || 'No bio yet. Add one in settings!'}</p>
            <div className="flex justify-center gap-2 mt-2">
              <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 border-none">Level {user.level}</Badge>
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 border-none">Pro Member</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Stats/Quick Actions */}
      <div className="grid grid-cols-1 gap-3">
        {menuItems.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="p-4 border-none shadow-sm flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${item.bg} ${item.color}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{item.label}</h4>
                  <p className="text-xs text-gray-500">Manage your {item.label.toLowerCase()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-indigo-600">{item.value}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Settings & Logout */}
      <div className="space-y-3 pt-4">
        <Button variant="outline" className="w-full h-12 rounded-2xl border-gray-200 text-gray-600 font-bold flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Settings
        </Button>
        <Button onClick={signOut} variant="ghost" className="w-full h-12 rounded-2xl text-red-500 hover:text-red-600 hover:bg-red-50 font-bold flex items-center gap-2">
          <LogOut className="w-5 h-5" />
          Log Out
        </Button>
      </div>
    </div>
  );
}
