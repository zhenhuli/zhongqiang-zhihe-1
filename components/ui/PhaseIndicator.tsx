'use client';

import React from 'react';
import { GamePhase } from '@/types/game';

interface PhaseIndicatorProps {
  phase: GamePhase;
  currentDay: number;
}

const phaseInfo: Record<GamePhase, { icon: string; text: string; desc: string }> = {
  waiting: { icon: '⏳', text: '等待中', desc: '等待其他玩家加入' },
  night: { icon: '🌙', text: '夜晚', desc: '天黑请闭眼...' },
  werewolf_turn: { icon: '🐺', text: '狼人行动', desc: '狼人请选择要击杀的目标' },
  seer_turn: { icon: '🔮', text: '预言家行动', desc: '预言家请选择要查验的玩家' },
  day: { icon: '☀️', text: '天亮了', desc: '昨晚有玩家被杀害...' },
  discussion: { icon: '💬', text: '讨论阶段', desc: '大家自由发言讨论' },
  voting: { icon: '🗳️', text: '投票阶段', desc: '投票选出你认为的狼人' },
  execution: { icon: '⚖️', text: '处决阶段', desc: '公布投票结果...' },
  game_over: { icon: '🎉', text: '游戏结束', desc: '恭喜获胜阵营！' },
};

const PhaseIndicator: React.FC<PhaseIndicatorProps> = ({ phase, currentDay }) => {
  const info = phaseInfo[phase];
  
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-[#16213e] to-[#1a1a2e] border border-[#2d3748]">
      <div className="w-14 h-14 rounded-xl bg-[#e94560]/20 flex items-center justify-center text-3xl">
        {info.icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-white">{info.text}</h3>
          {currentDay > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#e94560]/20 text-[#e94560]">
              第 {currentDay} 天
            </span>
          )}
        </div>
        <p className="text-sm text-[#a0aec0] mt-1">{info.desc}</p>
      </div>
    </div>
  );
};

export default PhaseIndicator;
