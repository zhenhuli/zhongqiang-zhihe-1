'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { User, Room, Message, RoomType, ChatContextType } from '@/types';

const ChatContext = createContext<ChatContextType | null>(null);

const SERVER_URL = 'http://localhost:8081';

export function ChatProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [nickname, setNickname] = useState('');

  useEffect(() => {
    const newSocket = io(SERVER_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('message', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
    });

    newSocket.on('users_update', (roomUsers: User[]) => {
      setUsers(roomUsers);
    });

    newSocket.on('read_update', (data: { userId: string; messageIds: string[] }) => {
      setMessages(prev => prev.map(msg => {
        if (data.messageIds.includes(msg.id)) {
          if (!msg.readBy.includes(data.userId)) {
            return { ...msg, readBy: [...msg.readBy, data.userId] };
          }
        }
        return msg;
      }));
    });

    newSocket.on('announcement_update', (data: { roomId: string; announcement: string }) => {
      setRoom(prev => prev ? { ...prev, announcement: data.announcement } : null);
    });

    newSocket.on('kicked', (data: { roomId: string; message: string }) => {
      alert(data.message);
      setRoom(null);
      setUsers([]);
      setMessages([]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const createRoom = useCallback(async (name: string, type: RoomType): Promise<Room | null> => {
    if (!socket || !nickname) return null;

    return new Promise((resolve) => {
      socket.emit('create_room', { name, type, nickname }, (response: any) => {
        if (response.success) {
          setRoom(response.room);
          setMessages(response.messages);
          setUser(response.user || null);
          resolve(response.room);
        } else {
          resolve(null);
        }
      });
    });
  }, [socket, nickname]);

  const joinRoom = useCallback(async (roomId: string): Promise<boolean> => {
    if (!socket || !nickname) return false;

    return new Promise((resolve) => {
      socket.emit('join_room', { roomId, nickname }, (response: any) => {
        if (response.success) {
          setRoom(response.room);
          setMessages(response.messages);
          setUsers(response.users);
          setUser(response.user);
          resolve(true);
        } else {
          resolve(false);
        }
      });
    });
  }, [socket, nickname]);

  const leaveRoom = useCallback(() => {
    if (!socket || !room) return;
    socket.emit('leave_room', { roomId: room.id });
    setRoom(null);
    setUsers([]);
    setMessages([]);
  }, [socket, room]);

  const sendMessage = useCallback(async (content: string, type: 'text' | 'emoji'): Promise<boolean> => {
    if (!socket || !room) return false;

    return new Promise((resolve) => {
      socket.emit('send_message', { roomId: room.id, content, type }, (response: any) => {
        resolve(response.success);
      });
    });
  }, [socket, room]);

  const sendAnnouncement = useCallback(async (content: string): Promise<boolean> => {
    if (!socket || !room) return false;

    return new Promise((resolve) => {
      socket.emit('send_announcement', { roomId: room.id, content }, (response: any) => {
        resolve(response.success);
      });
    });
  }, [socket, room]);

  const muteUser = useCallback(async (userId: string): Promise<boolean> => {
    if (!socket || !room) return false;

    return new Promise((resolve) => {
      socket.emit('mute_user', { roomId: room.id, targetUserId: userId }, (response: any) => {
        resolve(response.success);
      });
    });
  }, [socket, room]);

  const unmuteUser = useCallback(async (userId: string): Promise<boolean> => {
    if (!socket || !room) return false;

    return new Promise((resolve) => {
      socket.emit('unmute_user', { roomId: room.id, targetUserId: userId }, (response: any) => {
        resolve(response.success);
      });
    });
  }, [socket, room]);

  const kickUser = useCallback(async (userId: string): Promise<boolean> => {
    if (!socket || !room) return false;

    return new Promise((resolve) => {
      socket.emit('kick_user', { roomId: room.id, targetUserId: userId }, (response: any) => {
        resolve(response.success);
      });
    });
  }, [socket, room]);

  const markRead = useCallback((messageIds: string[]) => {
    if (!socket || !room) return;
    socket.emit('mark_read', { roomId: room.id, messageIds });
  }, [socket, room]);

  const value: ChatContextType = {
    user,
    room,
    users,
    messages,
    socket,
    isConnected,
    nickname,
    setNickname,
    createRoom,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendAnnouncement,
    muteUser,
    unmuteUser,
    kickUser,
    markRead,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
