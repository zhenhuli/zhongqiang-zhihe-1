'use client';

import React from 'react';
import { Role } from '@/types/game';

interface RoleRevealProps {
  role: Role;
  onClose: () => void;
}

const roleDetails: Record<Role, { icon: string; name: string; desc: string; color: string }> = {
  villager: {
    icon: '👨‍🌾',
    name: '平民',
    desc: '你是一个普通的村民，没有特殊能力，但你有投票权。通过发言和投票找出所有狼人即可获胜！',
    color: 'from-green-500 to-green-700',
  },
  werewolf: {
    icon: '🐺',
    name: '狼人',
    desc: '你是一个狼人！每晚可以选择击杀一名玩家。你的目标是让狼人数量大于等于好人数量。晚上可以和其他狼人交流。',
    color: 'from-red-500 to-red-700',
  },
  seer: {
    icon: '🔮',
    name: '预言家',
    desc: '你是预言家！每晚可以选择查验一名玩家的身份，知道他是狼人还是好人。利用你的信息帮助好人阵营获胜！',
    color: 'from-purple-500 to-purple-700',
  },
};

const RoleReveal: React.FC<RoleRevealProps> = ({ role, onClose }) => {
  const details = roleDetails[role];
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="w-full max-w-sm animate-bounce-in">
        <div className={`bg-gradient-to-br ${details.color} rounded-3xl p-6 text-center shadow-2xl`}>
          <div className="text-6xl mb-4">{details.icon}</div>
          <h2 className="text-2xl font-bold text-white mb-2">你的身份是</h2>
          <h1 className="text-4xl font-bold text-white mb-4">{details.name}</h1>
          <p className="text-white/90 text-sm leading-relaxed mb-6">{details.desc}</p>
          
          <button
            onClick={onClose}
            className="w-full py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-xl transition-colors"
          >
            我知道了
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleReveal;
