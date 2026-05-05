'use client';

import React from 'react';
import { Player, Role } from '@/types/game';

interface PlayerCardProps {
  player: Player;
  isSelected?: boolean;
  isMyself?: boolean;
  showRole?: boolean;
  onClick?: () => void;
}

const roleIcons: Record<Role, string> = {
  villager: '👨‍🌾',
  werewolf: '🐺',
  seer: '🔮',
};

const roleNames: Record<Role, string> = {
  villager: '平民',
  werewolf: '狼人',
  seer: '预言家',
};

const roleColors: Record<Role, string> = {
  villager: 'bg-green-600/20 text-green-400 border-green-500/30',
  werewolf: 'bg-red-600/20 text-red-400 border-red-500/30',
  seer: 'bg-purple-600/20 text-purple-400 border-purple-500/30',
};

const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  isSelected = false,
  isMyself = false,
  showRole = false,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all duration-200 ${
        !player.isAlive
          ? 'bg-gray-800/50 border-gray-700 opacity-60'
          : isSelected
          ? 'bg-[#e94560]/20 border-[#e94560] shadow-lg shadow-[#e94560]/20'
          : isMyself
          ? 'bg-[#16213e] border-[#4ade80]'
          : 'bg-[#16213e] border-[#2d3748] hover:border-[#4a5568] cursor-pointer'
      }`}
    >
      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2 ${
        !player.isAlive ? 'grayscale' : ''
      }`}>
        {showRole && player.role ? roleIcons[player.role] : isMyself ? '😊' : '😶'}
      </div>
      
      <div className="text-center">
        <p className={`text-sm font-medium ${!player.isAlive ? 'line-through text-gray-500' : 'text-white'}`}>
          {player.name}
          {isMyself && <span className="text-[#4ade80] ml-1">(我)</span>}
          {player.isHost && <span className="text-yellow-400 ml-1">👑</span>}
        </p>
        
        {!player.isAlive && (
          <p className="text-xs text-red-400 mt-1">已淘汰</p>
        )}
        
        {showRole && player.role && player.isAlive && (
          <div className={`mt-1 px-2 py-0.5 rounded-full text-xs border ${roleColors[player.role]}`}>
            {roleNames[player.role]}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerCard;
