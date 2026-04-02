import { Gift } from './types';

export const GIFTS: Gift[] = [
  { id: 'rose', name: 'Rose', price: 10, icon: '🌹' },
  { id: 'heart', name: 'Heart', price: 50, icon: '❤️' },
  { id: 'diamond', name: 'Diamond', price: 100, icon: '💎' },
  { id: 'crown', name: 'Crown', price: 500, icon: '👑' },
  { id: 'car', name: 'Super Car', price: 1000, icon: '🏎️' },
  { id: 'rocket', name: 'Rocket', price: 5000, icon: '🚀' },
];

export const MOCK_ROOMS = [
  {
    id: '1',
    name: 'Late Night Vibes',
    description: 'Chill music and late night talks',
    ownerId: 'user1',
    type: 'voice',
    membersCount: 42,
    tags: ['Chill', 'Music'],
    thumbnail: 'https://picsum.photos/seed/vibes/400/300'
  },
  {
    id: '2',
    name: 'Gaming Hub',
    description: 'Discussing the latest games',
    ownerId: 'user2',
    type: 'chat',
    membersCount: 128,
    tags: ['Gaming', 'Tech'],
    thumbnail: 'https://picsum.photos/seed/gaming/400/300'
  },
  {
    id: '3',
    name: 'Poetry Corner',
    description: 'Share your poems and stories',
    ownerId: 'user3',
    type: 'voice',
    membersCount: 15,
    tags: ['Art', 'Poetry'],
    thumbnail: 'https://picsum.photos/seed/poetry/400/300'
  }
];
