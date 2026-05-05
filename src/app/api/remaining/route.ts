import { NextResponse } from "next/server";
import { getRemainingDraws, DAILY_DRAW_LIMIT } from "@/lib/store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    // 验证手机号
    if (!phone) {
      return NextResponse.json(
        { success: false, message: "请提供手机号" },
        { status: 400 }
      );
    }

    // 获取剩余抽奖次数
    const remainingDraws = getRemainingDraws(phone);

    return NextResponse.json({
      success: true,
      remainingDraws,
      dailyLimit: DAILY_DRAW_LIMIT,
    });
  } catch (error) {
    console.error("获取剩余次数错误:", error);
    return NextResponse.json(
      { success: false, message: "获取剩余次数失败，请稍后重试" },
      { status: 500 }
    );
  }
}
