import type { NextApiRequest, NextApiResponse } from "next";
import { store } from "@/lib/store";
import { RegisterRequest } from "@/lib/types";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { username, password, name } = req.body as RegisterRequest;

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

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "密码长度不能少于6位",
      });
    }

    const user = store.registerUser({ username, password, name });
    
    if (!user) {
      return res.status(409).json({
        success: false,
        error: "账号已存在",
      });
    }

    return res.status(201).json({
      success: true,
      data: user,
    });
  }

  return res.status(405).json({
    success: false,
    error: "方法不支持",
  });
}
