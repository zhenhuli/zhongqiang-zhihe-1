import type { NextApiRequest, NextApiResponse } from "next";
import { store } from "@/lib/store";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    const whiteboards = store.getAllWhiteboards();
    return res.status(200).json({
      success: true,
      data: whiteboards,
    });
  }

  if (req.method === "POST") {
    const { name } = req.body;

    if (!name || typeof name !== "string") {
      return res.status(400).json({
        success: false,
        error: "白板名称不能为空",
      });
    }

    const whiteboard = store.createWhiteboard(name);
    return res.status(201).json({
      success: true,
      data: whiteboard,
    });
  }

  return res.status(405).json({
    success: false,
    error: "方法不支持",
  });
}
