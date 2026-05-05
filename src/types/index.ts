export interface Prize {
  id: string;
  name: string;
  description: string;
  probability: number; // 概率权重，数值越大概率越高
  icon: string;
  bgColor: string;
}

export interface User {
  phone: string;
  lastDrawTime: number; // 最后一次抽奖时间戳
  dailyDraws: number; // 今日已抽奖次数
}

export interface DrawRecord {
  id: string;
  phone: string;
  prizeId: string;
  prizeName: string;
  drawTime: string;
}

export interface DrawRequest {
  phone: string;
}

export interface DrawResponse {
  success: boolean;
  message: string;
  prize?: Prize;
  remainingDraws?: number;
}

export interface LoginRequest {
  phone: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  phone?: string;
  remainingDraws?: number;
}
