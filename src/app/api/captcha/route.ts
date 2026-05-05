import { NextResponse } from "next/server";
import { generateCaptcha, generateCaptchaSvg } from "@/lib/store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    // 验证手机号格式
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: "请输入正确的手机号" },
        { status: 400 }
      );
    }

    // 生成验证码
    const { id, code } = generateCaptcha(phone);

    // 生成SVG图片
    const svg = generateCaptchaSvg(code);

    // 将SVG转换为base64
    const base64Svg = Buffer.from(svg).toString("base64");
    const dataUrl = `data:image/svg+xml;base64,${base64Svg}`;

    return NextResponse.json({
      success: true,
      captchaId: id,
      captchaImage: dataUrl,
      message: "验证码已生成",
    });
  } catch (error) {
    console.error("生成验证码错误:", error);
    return NextResponse.json(
      { success: false, message: "生成验证码失败，请稍后重试" },
      { status: 500 }
    );
  }
}
