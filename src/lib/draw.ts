import { Prize } from "@/types";
import { prizes } from "./store";

// 根据概率权重随机选择奖品
export function drawPrize(): Prize {
  // 计算总概率权重
  const totalWeight = prizes.reduce((sum, prize) => sum + prize.probability, 0);
  
  // 生成随机数
  const random = Math.random() * totalWeight;
  
  // 根据随机数选择奖品
  let cumulative = 0;
  for (const prize of prizes) {
    cumulative += prize.probability;
    if (random < cumulative) {
      return prize;
    }
  }
  
  // 默认返回最后一个奖品（理论上不会执行到这里）
  return prizes[prizes.length - 1];
}

// 计算每个奖品的中奖概率百分比
export function calculateProbabilityPercentage(): { name: string; percentage: string }[] {
  const totalWeight = prizes.reduce((sum, prize) => sum + prize.probability, 0);
  
  return prizes.map(prize => ({
    name: prize.name,
    percentage: ((prize.probability / totalWeight) * 100).toFixed(2) + "%",
  }));
}

// 获取奖品在轮盘中的角度范围
export function getPrizeAngleRange(prizeIndex: number, totalPrizes: number): { start: number; end: number } {
  const anglePerPrize = 360 / totalPrizes;
  const start = prizeIndex * anglePerPrize;
  const end = (prizeIndex + 1) * anglePerPrize;
  
  return { start, end };
}

// 获取奖品索引
export function getPrizeIndex(prizeId: string): number {
  return prizes.findIndex(prize => prize.id === prizeId);
}

// 根据角度计算中奖的奖品索引
export function getPrizeIndexByAngle(angle: number, totalPrizes: number): number {
  // 归一化角度到 0-360
  const normalizedAngle = ((angle % 360) + 360) % 360;
  const anglePerPrize = 360 / totalPrizes;
  
  // 计算奖品索引（注意：轮盘旋转方向与角度计算可能需要调整）
  // 这里假设指针在顶部，奖品顺时针排列
  return Math.floor((360 - normalizedAngle) / anglePerPrize) % totalPrizes;
}
