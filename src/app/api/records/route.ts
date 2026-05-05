import { NextResponse } from "next/server";
import { getUserRecords } from "@/lib/store";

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

    // 获取用户中奖记录
    const records = getUserRecords(phone);

    // 格式化时间
    const formattedRecords = records.map(record => ({
      ...record,
      formattedTime: new Date(record.drawTime).toLocaleString("zh-CN"),
    }));

    return NextResponse.json({
      success: true,
      records: formattedRecords,
    });
  } catch (error) {
    console.error("获取中奖记录错误:", error);
    return NextResponse.json(
      { success: false, message: "获取中奖记录失败，请稍后重试" },
      { status: 500 }
    );
  }
}
