import type { NextApiRequest, NextApiResponse } from "next";
import { store } from "@/lib/store";
import { DrawCommand } from "@/lib/types";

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

  if (req.method === "GET") {
    const fromTimestamp = req.query.fromTimestamp
      ? Number(req.query.fromTimestamp)
      : undefined;
    
    const commands = store.getCommands(id, fromTimestamp);
    
    return res.status(200).json({
      success: true,
      data: commands,
    });
  }

  if (req.method === "POST") {
    const command: DrawCommand = req.body;

    if (!command.id || !command.type || !command.userId || !command.boardId) {
      return res.status(400).json({
        success: false,
        error: "无效的绘制指令",
      });
    }

    if (command.boardId !== id) {
      return res.status(400).json({
        success: false,
        error: "指令所属白板ID不匹配",
      });
    }

    const added = store.addCommand(id, command);
    if (added) {
      return res.status(201).json({
        success: true,
        data: command,
      });
    }

    return res.status(500).json({
      success: false,
      error: "添加指令失败",
    });
  }

  if (req.method === "DELETE") {
    const cleared = store.clearBoard(id);
    if (cleared) {
      return res.status(200).json({
        success: true,
        message: "所有指令已清空",
      });
    }

    return res.status(500).json({
      success: false,
      error: "清空指令失败",
    });
  }

  return res.status(405).json({
    success: false,
    error: "方法不支持",
  });
}
