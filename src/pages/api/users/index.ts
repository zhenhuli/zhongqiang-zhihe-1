import type { NextApiRequest, NextApiResponse } from "next";
import { store } from "@/lib/store";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { name } = req.body;

    if (!name || typeof name !== "string") {
      return res.status(400).json({
        success: false,
        error: "用户名不能为空",
      });
    }

    const user = store.createUser(name);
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
