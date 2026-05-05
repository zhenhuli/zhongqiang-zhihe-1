import { Prize, User, DrawRecord } from "@/types";

export const DAILY_DRAW_LIMIT = 3; // 每日每人抽奖次数上限
export const DRAW_COOLDOWN = 3000; // 抽奖冷却时间，毫秒
export const CAPTCHA_EXPIRE_TIME = 60000; // 验证码过期时间，60秒
export const CAPTCHA_LENGTH = 4; // 验证码长度

// 验证码存储 - 内存存储
interface CaptchaInfo {
  code: string;
  phone: string;
  createTime: number;
  used: boolean;
}

export let captchas: Map<string, CaptchaInfo> = new Map();

// 奖品配置 - 内存存储
export const prizes: Prize[] = [
  { id: "1", name: "一等奖", description: "iPhone 15 Pro", probability: 1, icon: "📱", bgColor: "#FF4757" },
  { id: "2", name: "二等奖", description: "AirPods Pro", probability: 5, icon: "🎧", bgColor: "#2ED573" },
  { id: "3", name: "三等奖", description: "100元红包", probability: 10, icon: "🧧", bgColor: "#FFA502" },
  { id: "4", name: "四等奖", description: "20元优惠券", probability: 20, icon: "🎫", bgColor: "#1E90FF" },
  { id: "5", name: "五等奖", description: "5元优惠券", probability: 30, icon: "🎟️", bgColor: "#9B59B6" },
  { id: "6", name: "谢谢参与", description: "下次再来", probability: 34, icon: "😉", bgColor: "#95A5A6" },
];

// 用户数据 - 内存存储
export let users: Map<string, User> = new Map();

// 抽奖记录 - 内存存储
export let drawRecords: DrawRecord[] = [];

// 生成唯一ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 获取今日日期字符串
export function getTodayString(): string {
  return new Date().toDateString();
}

// 检查是否是新的一天
export function isNewDay(user: User): boolean {
  const today = getTodayString();
  const lastDrawDate = new Date(user.lastDrawTime).toDateString();
  return today !== lastDrawDate;
}

// 获取用户剩余抽奖次数
export function getRemainingDraws(phone: string): number {
  const user = users.get(phone);
  if (!user) return DAILY_DRAW_LIMIT;
  
  if (isNewDay(user)) {
    return DAILY_DRAW_LIMIT;
  }
  
  return Math.max(0, DAILY_DRAW_LIMIT - user.dailyDraws);
}

// 检查抽奖冷却时间
export function canDrawNow(phone: string): boolean {
  const user = users.get(phone);
  if (!user) return true;
  
  const now = Date.now();
  return now - user.lastDrawTime >= DRAW_COOLDOWN;
}

// 更新用户抽奖信息
export function updateUserDraw(phone: string): void {
  const now = Date.now();
  let user = users.get(phone);
  
  if (!user) {
    user = {
      phone,
      lastDrawTime: now,
      dailyDraws: 1,
    };
  } else {
    if (isNewDay(user)) {
      user.dailyDraws = 1;
    } else {
      user.dailyDraws += 1;
    }
    user.lastDrawTime = now;
  }
  
  users.set(phone, user);
}

// 记录中奖结果
export function recordDraw(phone: string, prize: Prize): DrawRecord {
  const record: DrawRecord = {
    id: generateId(),
    phone,
    prizeId: prize.id,
    prizeName: prize.name,
    drawTime: new Date().toISOString(),
  };
  
  drawRecords.push(record);
  return record;
}

// 获取个人中奖记录
export function getUserRecords(phone: string): DrawRecord[] {
  return drawRecords.filter(record => record.phone === phone);
}

// 生成随机验证码
export function generateCaptchaCode(): string {
  const chars = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < CAPTCHA_LENGTH; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// 生成验证码
export function generateCaptcha(phone: string): { id: string; code: string } {
  // 清理过期验证码
  cleanupExpiredCaptchas();

  const code = generateCaptchaCode();
  const id = generateId();

  captchas.set(id, {
    code,
    phone,
    createTime: Date.now(),
    used: false,
  });

  return { id, code };
}

// 验证验证码
export function verifyCaptcha(phone: string, captchaId: string, captchaCode: string): boolean {
  const captcha = captchas.get(captchaId);

  if (!captcha) {
    return false;
  }

  // 检查是否已使用
  if (captcha.used) {
    return false;
  }

  // 检查手机号是否匹配
  if (captcha.phone !== phone) {
    return false;
  }

  // 检查是否过期
  const now = Date.now();
  if (now - captcha.createTime > CAPTCHA_EXPIRE_TIME) {
    captchas.delete(captchaId);
    return false;
  }

  // 检查验证码是否正确（不区分大小写）
  if (captcha.code.toUpperCase() !== captchaCode.toUpperCase()) {
    return false;
  }

  // 标记为已使用
  captcha.used = true;
  return true;
}

// 清理过期验证码
export function cleanupExpiredCaptchas(): void {
  const now = Date.now();
  for (const [id, captcha] of captchas) {
    if (now - captcha.createTime > CAPTCHA_EXPIRE_TIME) {
      captchas.delete(id);
    }
  }
}

// 生成验证码图片的SVG
export function generateCaptchaSvg(code: string): string {
  const width = 120;
  const height = 40;
  const chars = code.split("");

  // 随机颜色
  const getRandomColor = (min: number, max: number) => {
    const r = min + Math.floor(Math.random() * (max - min));
    const g = min + Math.floor(Math.random() * (max - min));
    const b = min + Math.floor(Math.random() * (max - min));
    return `rgb(${r},${g},${b})`;
  };

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;

  // 背景
  svg += `<rect width="${width}" height="${height}" fill="${getRandomColor(240, 255)}" />`;

  // 干扰线
  for (let i = 0; i < 4; i++) {
    const x1 = Math.random() * width;
    const y1 = Math.random() * height;
    const x2 = Math.random() * width;
    const y2 = Math.random() * height;
    svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${getRandomColor(150, 200)}" stroke-width="1" />`;
  }

  // 干扰点
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    svg += `<circle cx="${x}" cy="${y}" r="${Math.random() * 2}" fill="${getRandomColor(100, 200)}" />`;
  }

  // 文字
  const charWidth = width / (chars.length + 1);
  chars.forEach((char, index) => {
    const x = charWidth * (index + 1);
    const y = height / 2 + (Math.random() - 0.5) * 10;
    const rotate = (Math.random() - 0.5) * 30;
    const fontSize = 24 + Math.random() * 6;

    svg += `<text x="${x}" y="${y}" 
      font-family="Arial, sans-serif" 
      font-size="${fontSize}" 
      font-weight="bold" 
      fill="${getRandomColor(0, 100)}"
      text-anchor="middle"
      dominant-baseline="middle"
      transform="rotate(${rotate}, ${x}, ${y})">${char}</text>`;
  });

  svg += "</svg>";
  return svg;
}
