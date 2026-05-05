"use client";

import React from "react";
import { ToolType } from "@/lib/types";

interface ToolbarProps {
  currentTool: ToolType;
  setCurrentTool: (tool: ToolType) => void;
  currentColor: string;
  setCurrentColor: (color: string) => void;
  currentLineWidth: number;
  setCurrentLineWidth: (width: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onPlayback: () => void;
  onSnapshot: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isReplaying: boolean;
}

const colors = [
  "#000000",
  "#EF4444",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
];

const tools: { type: ToolType; label: string; icon: string }[] = [
  { type: "pen", label: "画笔", icon: "✏️" },
  { type: "line", label: "直线", icon: "📏" },
  { type: "rectangle", label: "矩形", icon: "⬜" },
  { type: "circle", label: "圆形", icon: "⭕" },
  { type: "text", label: "文字", icon: "📝" },
  { type: "eraser", label: "橡皮擦", icon: "🧽" },
];

export default function Toolbar({
  currentTool,
  setCurrentTool,
  currentColor,
  setCurrentColor,
  currentLineWidth,
  setCurrentLineWidth,
  onUndo,
  onRedo,
  onClear,
  onPlayback,
  onSnapshot,
  canUndo,
  canRedo,
  isReplaying,
}: ToolbarProps) {
  return (
    <div className="flex flex-col gap-4 p-4 bg-gray-50 border-r border-gray-200 w-20 min-h-full">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-gray-500 text-center">工具</span>
        {tools.map((tool) => (
          <button
            key={tool.type}
            onClick={() => setCurrentTool(tool.type)}
            className={`p-3 rounded-lg transition-all duration-200 flex flex-col items-center gap-1 ${
              currentTool === tool.type
                ? "bg-blue-500 text-white shadow-md"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
            }`}
            title={tool.label}
          >
            <span className="text-lg">{tool.icon}</span>
            <span className="text-xs">{tool.label}</span>
          </button>
        ))}
      </div>

      <div className="border-t border-gray-300 pt-4">
        <span className="text-xs font-semibold text-gray-500 text-center block mb-2">颜色</span>
        <div className="grid grid-cols-2 gap-2">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setCurrentColor(color)}
              className={`w-6 h-6 rounded-full border-2 transition-all duration-200 ${
                currentColor === color
                  ? "border-blue-500 scale-110"
                  : "border-gray-300 hover:border-gray-400"
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-gray-300 pt-4">
        <span className="text-xs font-semibold text-gray-500 text-center block mb-2">
          线宽: {currentLineWidth}
        </span>
        <input
          type="range"
          min="1"
          max="20"
          value={currentLineWidth}
          onChange={(e) => setCurrentLineWidth(Number(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-center mt-2">
          <div
            className="rounded-full bg-gray-800"
            style={{ width: currentLineWidth * 2, height: currentLineWidth * 2 }}
          />
        </div>
      </div>

      <div className="border-t border-gray-300 pt-4 flex flex-col gap-2">
        <span className="text-xs font-semibold text-gray-500 text-center">操作</span>
        <div className="flex gap-2">
          <button
            onClick={onUndo}
            disabled={!canUndo || isReplaying}
            className={`flex-1 p-2 rounded-lg text-xs transition-all duration-200 ${
              canUndo && !isReplaying
                ? "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
            title="撤销 (Ctrl+Z)"
          >
            ↩️ 撤销
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo || isReplaying}
            className={`flex-1 p-2 rounded-lg text-xs transition-all duration-200 ${
              canRedo && !isReplaying
                ? "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
            title="重做 (Ctrl+Shift+Z)"
          >
            ↪️ 重做
          </button>
        </div>
        
        <button
          onClick={onSnapshot}
          disabled={isReplaying}
          className={`p-2 rounded-lg text-xs transition-all duration-200 ${
            !isReplaying
              ? "bg-green-500 text-white hover:bg-green-600"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
          title="保存快照"
        >
          📸 快照
        </button>
        
        <button
          onClick={onPlayback}
          className={`p-2 rounded-lg text-xs transition-all duration-200 ${
            isReplaying
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-blue-500 text-white hover:bg-blue-600"
          }`}
          title={isReplaying ? "停止回放" : "历史回放"}
        >
          {isReplaying ? "⏹️ 停止" : "▶️ 回放"}
        </button>
        
        <button
          onClick={onClear}
          disabled={isReplaying}
          className={`p-2 rounded-lg text-xs transition-all duration-200 ${
            !isReplaying
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
          title="清空画布"
        >
          🗑️ 清空
        </button>
      </div>
    </div>
  );
}
