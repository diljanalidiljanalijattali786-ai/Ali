import { GIFTS } from '../constants';
import { Gift } from '../types';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';

interface GiftPickerProps {
  onSend: (gift: Gift) => void;
  userCoins: number;
}

export function GiftPicker({ onSend, userCoins }: GiftPickerProps) {
  return (
    <div className="grid grid-cols-3 gap-3 p-4 bg-white rounded-2xl shadow-xl border border-gray-100">
      {GIFTS.map((gift) => (
        <motion.button
          key={gift.id}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={userCoins < gift.price}
          onClick={() => onSend(gift)}
          className={`flex flex-col items-center p-3 rounded-xl border transition-all ${
            userCoins < gift.price ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:border-indigo-500 hover:bg-indigo-50'
          }`}
        >
          <span className="text-3xl mb-2">{gift.icon}</span>
          <span className="text-xs font-semibold">{gift.name}</span>
          <span className="text-[10px] text-indigo-600 font-bold">{gift.price} 🪙</span>
        </motion.button>
      ))}
    </div>
  );
}
