"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Whiteboard from "@/components/Whiteboard";
import { DrawCommand, Whiteboard as WhiteboardType, Snapshot } from "@/lib/types";

export default function BoardPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const boardId = params.id as string;
  const userId = searchParams.get("userId") || "";

  const [whiteboard, setWhiteboard] = useState<WhiteboardType | null>(null);
  const [initialCommands, setInitialCommands] = useState<DrawCommand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(false);

  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!userId) {
      router.push("/");
      return;
    }

    fetchWhiteboard();

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [boardId, userId, router]);

  const fetchWhiteboard = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/whiteboards/${boardId}`);
      const data = await response.json();

      if (data.success) {
        setWhiteboard(data.data);
        setInitialCommands(data.data.commands || []);
        lastSyncTimeRef.current = Date.now();
        startSync();
      } else {
        setError(data.error || "获取白板信息失败");
      }
    } catch (err) {
      setError("获取白板信息失败");
    } finally {
      setLoading(false);
    }
  };

  const startSync = () => {
    setIsOnline(true);
    syncIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(
          `/api/whiteboards/${boardId}/commands?fromTimestamp=${lastSyncTimeRef.current}`
        );
        const data = await response.json();

        if (data.success && data.data.length > 0) {
          lastSyncTimeRef.current = Date.now();
          setInitialCommands((prev) => [...prev, ...data.data]);
        }
      } catch (err) {
        console.error("同步失败:", err);
      }
    }, 1000);
  };

  const handleCommandAdded = async (command: DrawCommand) => {
    try {
      await fetch(`/api/whiteboards/${boardId}/commands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
      });
    } catch (err) {
      console.error("提交指令失败:", err);
    }
  };

  const handleSnapshotSaved = async (snapshot: Snapshot) => {
    try {
      await fetch(`/api/whiteboards/${boardId}/snapshots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snapshot),
      });
    } catch (err) {
      console.error("保存快照失败:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载白板中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            加载失败
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href="/"
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="px-3 py-1 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors text-sm"
          >
            ← 返回
          </Link>
          <h1 className="text-lg font-semibold text-gray-800">
            {whiteboard?.name || "在线白板"}
          </h1>
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? "bg-green-500" : "bg-red-500"
              }`}
            ></span>
            <span className="text-sm text-gray-500">
              {isOnline ? "已连接" : "未连接"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            在线用户: {whiteboard?.users.length || 0} 人
          </span>
          <span className="text-sm text-gray-500">
            白板ID: {boardId}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <Whiteboard
          boardId={boardId}
          userId={userId}
          initialCommands={initialCommands}
          onCommandAdded={handleCommandAdded}
          onSnapshotSaved={handleSnapshotSaved}
        />
      </div>
    </div>
  );
}
