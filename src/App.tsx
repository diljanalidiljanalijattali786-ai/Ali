import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home as HomeIcon, MessageSquare, Gamepad2, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import React, { useEffect } from 'react';
import { doc, getDocFromCache, getDocFromServer } from 'firebase/firestore';
import { db } from './firebase';

// Import components
import { Home } from './components/Home';
import { RoomsList } from './components/RoomsList';
import { ChatRoom } from './components/ChatRoom';
import { MiniGames } from './components/MiniGames';
import { Profile } from './components/Profile';
import { ErrorBoundary } from './components/ErrorBoundary';

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link to={to} className={cn(
      "flex flex-col items-center gap-1 transition-all relative py-2",
      isActive ? "text-indigo-600 scale-110" : "text-gray-400 hover:text-gray-600"
    )}>
      <Icon className={cn("w-6 h-6", isActive && "fill-indigo-50")} />
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
      {isActive && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute -top-1 w-1 h-1 bg-indigo-600 rounded-full"
        />
      )}
    </Link>
  );
};

function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isChatRoom = location.pathname.startsWith('/room/');

  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-50 shadow-2xl overflow-hidden relative">
      <main className={cn("flex-1 overflow-y-auto", !isChatRoom && "pb-20")}>
        <AnimatePresence mode="wait">
          {children}
        </AnimatePresence>
      </main>

      {!isChatRoom && (
        <nav className="fixed bottom-0 w-full max-w-md bg-white/80 backdrop-blur-lg border-t px-8 py-2 flex justify-between items-center z-50 rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <NavItem to="/" icon={HomeIcon} label="Home" />
          <NavItem to="/rooms" icon={MessageSquare} label="Rooms" />
          <NavItem to="/games" icon={Gamepad2} label="Games" />
          <NavItem to="/profile" icon={UserIcon} label="Profile" />
        </nav>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/rooms" element={<RoomsList />} />
            <Route path="/room/:id" element={<ChatRoom />} />
            <Route path="/games" element={<MiniGames />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </Layout>
      </Router>
    </ErrorBoundary>
  );
}

