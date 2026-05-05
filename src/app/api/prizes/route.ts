import { NextResponse } from "next/server";
import { prizes } from "@/lib/store";
import { calculateProbabilityPercentage } from "@/lib/draw";

export async function GET() {
  try {
    // 计算概率百分比
    const probabilityInfo = calculateProbabilityPercentage();
    
    // 组合奖品信息和概率
    const prizesWithProbability = prizes.map((prize, index) => ({
      ...prize,
      probabilityPercentage: probabilityInfo[index]?.percentage || "0%",
    }));

    return NextResponse.json({
      success: true,
      prizes: prizesWithProbability,
    });
  } catch (error) {
    console.error("获取奖品列表错误:", error);
    return NextResponse.json(
      { success: false, message: "获取奖品列表失败，请稍后重试" },
      { status: 500 }
    );
  }
}
