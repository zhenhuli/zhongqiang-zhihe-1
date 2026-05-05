import type { NextApiRequest, NextApiResponse } from "next";
import { store } from "@/lib/store";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (typeof id !== "string") {
    return res.status(400).json({
      success: false,
      error: "无效的白板ID",
    });
  }

  if (req.method === "GET") {
    const whiteboard = store.getWhiteboard(id);
    
    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        error: "白板不存在",
      });
    }

    return res.status(200).json({
      success: true,
      data: whiteboard,
    });
  }

  if (req.method === "DELETE") {
    const whiteboard = store.getWhiteboard(id);
    
    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        error: "白板不存在",
      });
    }

    const cleared = store.clearBoard(id);
    if (cleared) {
      return res.status(200).json({
        success: true,
        message: "白板已清空",
      });
    }
  }

  return res.status(405).json({
    success: false,
    error: "方法不支持",
  });
}
