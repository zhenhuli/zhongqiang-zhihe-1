"use client";

import { useEffect, useRef, useState } from "react";
import { Prize } from "@/types";

interface WheelProps {
  prizes: Prize[];
  isSpinning: boolean;
  targetIndex: number | null;
  onSpinComplete: () => void;
}

export default function Wheel({ prizes, isSpinning, targetIndex, onSpinComplete }: WheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const animationRef = useRef<number | null>(null);
  const spinStartTime = useRef<number>(0);
  const startRotation = useRef<number>(0);
  const totalRotation = useRef<number>(0);

  const prizeCount = prizes.length;
  const anglePerPrize = 360 / prizeCount;

  // 绘制轮盘
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制外边框
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 10, 0, 2 * Math.PI);
    ctx.fillStyle = "#FFD700";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#FFA500";
    ctx.stroke();

    // 绘制扇区
    prizes.forEach((prize, index) => {
      const startAngle = (index * anglePerPrize - 90) * (Math.PI / 180);
      const endAngle = ((index + 1) * anglePerPrize - 90) * (Math.PI / 180);

      // 绘制扇区背景
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = prize.bgColor;
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();

      // 绘制文字
      ctx.save();
      ctx.translate(centerX, centerY);
      const textAngle = (startAngle + endAngle) / 2;
      ctx.rotate(textAngle);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillText(prize.icon, radius * 0.6, 5);
      ctx.font = "12px Arial";
      ctx.fillText(prize.name, radius * 0.6, 20);

      ctx.restore();
    });

    // 绘制中心圆
    ctx.beginPath();
    ctx.arc(centerX, centerY, 40, 0, 2 * Math.PI);
    ctx.fillStyle = "#FF4757";
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.stroke();

    // 绘制中心文字
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("抽奖", centerX, centerY);
  }, [prizes, anglePerPrize]);

  // 旋转动画
  useEffect(() => {
    if (isSpinning && targetIndex !== null) {
      // 计算目标角度
      // 目标奖品的中心角度
      const targetAngle = 360 - (targetIndex * anglePerPrize + anglePerPrize / 2);
      // 添加多圈旋转
      const spins = 5 + Math.floor(Math.random() * 3);
      totalRotation.current = spins * 360 + targetAngle;
      startRotation.current = rotation;
      spinStartTime.current = Date.now();

      const animate = () => {
        const elapsed = Date.now() - spinStartTime.current;
        const duration = 4000; // 4秒旋转时间

        if (elapsed < duration) {
          // 使用缓动函数
          const progress = elapsed / duration;
          const easeOut = 1 - Math.pow(1 - progress, 3); // 缓出效果
          const currentRotation = startRotation.current + easeOut * totalRotation.current;
          
          setRotation(currentRotation);
          animationRef.current = requestAnimationFrame(animate);
        } else {
          // 动画结束
          const finalRotation = startRotation.current + totalRotation.current;
          setRotation(finalRotation);
          onSpinComplete();
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isSpinning, targetIndex, anglePerPrize, onSpinComplete]);

  return (
    <div className="relative">
      {/* 指针 */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
        <div className="w-0 h-0 border-l-8 border-r-8 border-t-16 border-l-transparent border-r-transparent border-t-red-500" 
             style={{ borderTopWidth: "24px" }}></div>
      </div>

      {/* 轮盘容器 */}
      <div 
        className="relative"
        style={{ 
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning ? "none" : "transform 0.1s ease-out"
        }}
      >
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="w-full max-w-xs mx-auto"
        />
      </div>
    </div>
  );
}
