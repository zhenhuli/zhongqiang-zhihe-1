import type { NextApiRequest, NextApiResponse } from "next";
import { store } from "@/lib/store";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { username, password } = req.body;

    if (!username || typeof username !== "string") {
      return res.status(400).json({
        success: false,
        error: "账号不能为空",
      });
    }

    if (!password || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        error: "密码不能为空",
      });
    }

    const user = store.loginUser(username, password);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "账号或密码错误",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  }

  return res.status(405).json({
    success: false,
    error: "方法不支持",
  });
}
