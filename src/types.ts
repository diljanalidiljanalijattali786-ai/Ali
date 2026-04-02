export interface User {
  id: string;
  displayName: string;
  photoURL: string;
  coins: number;
  level: number;
  bio?: string;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  type: 'voice' | 'chat';
  membersCount: number;
  tags: string[];
  thumbnail: string;
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderPhoto: string;
  text: string;
  timestamp: any;
  type: 'text' | 'gift';
  giftId?: string;
}

export interface Gift {
  id: string;
  name: string;
  price: number;
  icon: string;
  animation?: string;
}

export interface Game {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  path: string;
}
