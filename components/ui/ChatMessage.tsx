'use client';

import React from 'react';
import { ChatMessage as ChatMessageType } from '@/types/game';

interface ChatMessageProps {
  message: ChatMessageType;
  isMyself?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isMyself = false }) => {
  if (message.isSystem) {
    return (
      <div className="flex justify-center my-3">
        <div className="px-4 py-1.5 rounded-full bg-[#e94560]/10 text-[#e94560] text-xs">
          {message.content}
        </div>
      </div>
    );
  }
  
  return (
    <div className={`flex gap-2 my-2 ${isMyself ? 'flex-row-reverse' : ''}`}>
      <div className={`max-w-[75%] ${isMyself ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isMyself && (
          <span className="text-xs text-[#a0aec0] mb-1 px-1">{message.playerName}</span>
        )}
        <div
          className={`px-4 py-2.5 rounded-2xl ${
            isMyself
              ? 'bg-[#e94560] text-white rounded-br-md'
              : 'bg-[#16213e] text-white border border-[#2d3748] rounded-bl-md'
          }`}
        >
          <p className="text-sm leading-relaxed break-words">{message.content}</p>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
