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

  if (req.method === "GET") {
    const snapshots = store.getSnapshots(id);
    return res.status(200).json({
      success: true,
      data: snapshots,
    });
  }

  if (req.method === "POST") {
    const snapshot = store.saveSnapshot(id);
    if (snapshot) {
      return res.status(201).json({
        success: true,
        data: snapshot,
      });
    }

    return res.status(500).json({
      success: false,
      error: "保存快照失败",
    });
  }

  return res.status(405).json({
    success: false,
    error: "方法不支持",
  });
}
