"use client";

import { Prize } from "@/types";

interface PrizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  prize: Prize | null;
}

export default function PrizeModal({ isOpen, onClose, prize }: PrizeModalProps) {
  if (!isOpen || !prize) return null;

  const isThankYou = prize.name === "谢谢参与";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border-2 border-gray-100">
        {/* 头部背景 */}
        <div 
          className="h-32 flex items-center justify-center relative"
          style={{ backgroundColor: prize.bgColor }}
        >
          {/* 装饰元素 */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-4 -left-4 w-16 h-16 bg-white bg-opacity-20 rounded-full"></div>
            <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-white bg-opacity-20 rounded-full"></div>
          </div>

          {/* 奖品图标 */}
          <div className="text-6xl z-10 animate-bounce">
            {prize.icon}
          </div>
        </div>

        {/* 内容 */}
        <div className="p-6 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {isThankYou ? "很遗憾" : "恭喜您！"}
          </h2>
          <p className="text-xl font-medium text-gray-700 mb-2">
            {prize.name}
          </p>
          {!isThankYou && (
            <p className="text-gray-500 mb-4">
              {prize.description}
            </p>
          )}
          {isThankYou && (
            <p className="text-gray-500 mb-4">
              别灰心，明天再来试试吧！
            </p>
          )}

          {/* 按钮 */}
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}
