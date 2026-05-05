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

  const whiteboard = store.getWhiteboard(id);
  if (!whiteboard) {
    return res.status(404).json({
      success: false,
      error: "白板不存在",
    });
  }

  if (req.method === "POST") {
    const { userId } = req.body;

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({
        success: false,
        error: "用户ID不能为空",
      });
    }

    const user = store.getUser(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "用户不存在",
      });
    }

    const joined = store.joinBoard(id, userId);
    if (joined) {
      return res.status(200).json({
        success: true,
        message: "成功加入白板",
        data: {
          boardId: id,
          userId,
          users: store.getWhiteboard(id)?.users || [],
        },
      });
    }

    return res.status(500).json({
      success: false,
      error: "加入白板失败",
    });
  }

  if (req.method === "DELETE") {
    const { userId } = req.body;

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({
        success: false,
        error: "用户ID不能为空",
      });
    }

    const left = store.leaveBoard(id, userId);
    if (left) {
      return res.status(200).json({
        success: true,
        message: "成功离开白板",
      });
    }

    return res.status(500).json({
      success: false,
      error: "离开白板失败",
    });
  }

  return res.status(405).json({
    success: false,
    error: "方法不支持",
  });
}
