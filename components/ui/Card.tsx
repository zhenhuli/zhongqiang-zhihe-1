'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl bg-[#16213e] border border-[#2d3748] shadow-xl ${onClick ? 'cursor-pointer hover:border-[#e94560] transition-colors duration-200' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
