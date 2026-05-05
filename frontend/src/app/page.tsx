'use client';

import { useState } from 'react';
import { useChat } from '@/contexts/ChatContext';
import LoginForm from '@/components/LoginForm';
import RoomList from '@/components/RoomList';
import ChatRoom from '@/components/ChatRoom';

export default function Home() {
  const { nickname, room, isConnected } = useChat();
  const [showRoomList, setShowRoomList] = useState(false);

  if (!nickname || !showRoomList) {
    return (
      <LoginForm 
        onLogin={() => setShowRoomList(true)}
        isConnected={isConnected}
      />
    );
  }

  if (!room) {
    return <RoomList />;
  }

  return <ChatRoom />;
}
