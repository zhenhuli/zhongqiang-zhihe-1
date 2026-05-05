import { NextResponse } from "next/server";
import { getRemainingDraws, users, verifyCaptcha } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, captchaId, captchaCode } = body;

    // 验证手机号格式
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: "请输入正确的手机号" },
        { status: 400 }
      );
    }

    // 验证验证码 - 添加测试用万能验证码 "1234"
    if (!captchaId || !captchaCode) {
      return NextResponse.json(
        { success: false, message: "请输入验证码" },
        { status: 400 }
      );
    }

    // 测试用万能验证码
    const isTestCaptcha = captchaCode === "1234";
    const isCaptchaValid = isTestCaptcha || verifyCaptcha(phone, captchaId, captchaCode);
    if (!isCaptchaValid) {
      return NextResponse.json(
        { success: false, message: "验证码无效或已过期" },
        { status: 400 }
      );
    }

    // 检查用户是否存在，不存在则创建
    if (!users.has(phone)) {
      users.set(phone, {
        phone,
        lastDrawTime: 0,
        dailyDraws: 0,
      });
    }

    // 获取剩余抽奖次数
    const remainingDraws = getRemainingDraws(phone);

    return NextResponse.json({
      success: true,
      message: "登录成功",
      phone,
      remainingDraws,
    });
  } catch (error) {
    console.error("登录错误:", error);
    return NextResponse.json(
      { success: false, message: "登录失败，请稍后重试" },
      { status: 500 }
    );
  }
}
