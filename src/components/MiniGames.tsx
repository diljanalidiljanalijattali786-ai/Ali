import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Gamepad2, Trophy, Coins, Play, Info, Star } from 'lucide-react';

const GAMES = [
  { id: 'coin-flip', name: 'Coin Flip', description: 'Double your coins or lose it all!', icon: '🪙', color: 'from-yellow-400 to-orange-500' },
  { id: 'lucky-spin', name: 'Lucky Spin', description: 'Spin the wheel for big rewards!', icon: '🎡', color: 'from-purple-500 to-indigo-600' },
  { id: 'dice-roll', name: 'Dice Roll', description: 'Roll the dice and win big!', icon: '🎲', color: 'from-pink-500 to-rose-600' },
  { id: 'clicker', name: 'Clicker King', description: 'Click as fast as you can!', icon: '🖱️', color: 'from-green-400 to-emerald-600' },
];

export function MiniGames() {
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Mini Games</h1>
        <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1.5 rounded-full border border-yellow-200">
          <Coins className="w-4 h-4 text-yellow-600" />
          <span className="text-sm font-bold text-yellow-700">1,250</span>
        </div>
      </div>

      {/* Featured Game */}
      <Card className="relative overflow-hidden border-none bg-gradient-to-br from-indigo-600 to-purple-700 p-6 text-white shadow-xl shadow-indigo-200">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <span className="text-xs font-bold uppercase tracking-widest opacity-80">Weekly Tournament</span>
          </div>
          <h2 className="text-3xl font-black">Lucky Spin Royale</h2>
          <p className="text-indigo-100 text-sm max-w-[200px]">Win up to 10,000 coins in our weekly tournament!</p>
          <Button className="bg-white text-indigo-600 hover:bg-indigo-50 font-bold rounded-xl px-6">
            Join Now
          </Button>
        </div>
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-4 text-8xl opacity-20 select-none">🎡</div>
      </Card>

      {/* Game Grid */}
      <div className="grid grid-cols-2 gap-4">
        {GAMES.map((game, idx) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="p-4 border-none shadow-sm hover:shadow-md transition-all group cursor-pointer text-center relative overflow-hidden">
              <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
              <div className="text-5xl mb-3 transform group-hover:scale-110 transition-transform duration-300">{game.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1">{game.name}</h3>
              <p className="text-[10px] text-gray-500 line-clamp-2 mb-4">{game.description}</p>
              <Button size="sm" className="w-full bg-gray-900 hover:bg-black text-white text-[10px] font-bold rounded-lg h-8">
                PLAY NOW
              </Button>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Leaderboard Section */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Top Players
          </h3>
          <button className="text-xs text-indigo-600 font-bold">View All</button>
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((rank) => (
            <div key={rank} className="flex items-center justify-between p-3 bg-white rounded-2xl shadow-sm border border-gray-50">
              <div className="flex items-center gap-3">
                <span className={`w-6 text-center font-black ${rank === 1 ? 'text-yellow-500' : rank === 2 ? 'text-gray-400' : 'text-orange-400'}`}>
                  #{rank}
                </span>
                <div className="w-10 h-10 rounded-full bg-gray-100" />
                <div>
                  <h4 className="text-sm font-bold">Player Name</h4>
                  <p className="text-[10px] text-gray-500">25.4k coins won</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-yellow-600 font-bold text-xs">
                <Star className="w-3 h-3 fill-current" />
                Pro
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
