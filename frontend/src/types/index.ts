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

export interface ChatContextType {
  user: User | null;
  room: Room | null;
  users: User[];
  messages: Message[];
  socket: any;
  isConnected: boolean;
  nickname: string;
  setNickname: (nickname: string) => void;
  createRoom: (name: string, type: RoomType) => Promise<Room | null>;
  joinRoom: (roomId: string) => Promise<boolean>;
  leaveRoom: () => void;
  sendMessage: (content: string, type: 'text' | 'emoji') => Promise<boolean>;
  sendAnnouncement: (content: string) => Promise<boolean>;
  muteUser: (userId: string) => Promise<boolean>;
  unmuteUser: (userId: string) => Promise<boolean>;
  kickUser: (userId: string) => Promise<boolean>;
  markRead: (messageIds: string[]) => void;
}
