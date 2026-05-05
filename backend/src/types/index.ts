import { Socket } from 'socket.io';

export type RoomType = 'private' | 'group';

export interface User {
  id: string;
  nickname: string;
  socketId: string;
  roomId: string | null;
  isAdmin: boolean;
  isMuted: boolean;
  joinTime: number;
}

export interface Message {
  id: string;
  roomId: string;
  userId: string;
  nickname: string;
  content: string;
  type: 'text' | 'emoji' | 'system' | 'announcement';
  timestamp: number;
  readBy: string[];
}

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  creatorId: string;
  adminIds: string[];
  userIds: string[];
  createdAt: number;
  announcement: string | null;
}

export interface UserLastMessage {
  [userId: string]: {
    timestamp: number;
    count: number;
  };
}

export interface ClientSocket extends Socket {
  userId?: string;
}
