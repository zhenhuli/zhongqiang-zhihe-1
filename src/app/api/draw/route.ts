import { NextResponse } from "next/server";
import { 
  getRemainingDraws, 
  canDrawNow, 
  updateUserDraw, 
  recordDraw,
  DRAW_COOLDOWN
} from "@/lib/store";
import { drawPrize, getPrizeIndex } from "@/lib/draw";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone } = body;

    // 验证手机号
    if (!phone) {
      return NextResponse.json(
        { success: false, message: "请先登录" },
        { status: 401 }
      );
    }

    // 检查剩余抽奖次数
    const remainingDraws = getRemainingDraws(phone);
    if (remainingDraws <= 0) {
      return NextResponse.json(
        { success: false, message: "今日抽奖次数已用完，请明天再来" },
        { status: 403 }
      );
    }

    // 检查抽奖冷却时间
    if (!canDrawNow(phone)) {
      return NextResponse.json(
        { success: false, message: `抽奖过于频繁，请${DRAW_COOLDOWN / 1000}秒后再试` },
        { status: 429 }
      );
    }

    // 执行抽奖
    const prize = drawPrize();
    
    // 更新用户抽奖信息
    updateUserDraw(phone);
    
    // 记录中奖结果
    recordDraw(phone, prize);
    
    // 获取剩余抽奖次数
    const newRemainingDraws = getRemainingDraws(phone);
    
    // 获取奖品索引（用于前端轮盘旋转）
    const prizeIndex = getPrizeIndex(prize.id);

    return NextResponse.json({
      success: true,
      message: "抽奖成功",
      prize,
      prizeIndex,
      remainingDraws: newRemainingDraws,
    });
  } catch (error) {
    console.error("抽奖错误:", error);
    return NextResponse.json(
      { success: false, message: "抽奖失败，请稍后重试" },
      { status: 500 }
    );
  }
}
