"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { DrawCommand, ToolType, Snapshot } from "@/lib/types";
import WhiteboardCanvas from "./WhiteboardCanvas";
import Toolbar from "./Toolbar";

interface WhiteboardProps {
  boardId: string;
  userId: string;
  initialCommands?: DrawCommand[];
  onCommandAdded?: (command: DrawCommand) => void;
  onSnapshotSaved?: (snapshot: Snapshot) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export default function Whiteboard({
  boardId,
  userId,
  initialCommands = [],
  onCommandAdded,
  onSnapshotSaved,
}: WhiteboardProps) {
  const [currentTool, setCurrentTool] = useState<ToolType>("pen");
  const [currentColor, setCurrentColor] = useState("#000000");
  const [currentLineWidth, setCurrentLineWidth] = useState(3);
  const [commands, setCommands] = useState<DrawCommand[]>(initialCommands);
  const [undoStack, setUndoStack] = useState<DrawCommand[]>([]);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const [displayCommands, setDisplayCommands] = useState<DrawCommand[]>(initialCommands);
  const replayIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleDrawCommand = useCallback(
    (command: DrawCommand) => {
      setCommands((prev) => [...prev, command]);
      setDisplayCommands((prev) => [...prev, command]);
      setUndoStack([]);
      if (onCommandAdded) {
        onCommandAdded(command);
      }
    },
    [onCommandAdded]
  );

  const handleUndo = useCallback(() => {
    if (commands.length === 0) return;

    const lastCommand = commands[commands.length - 1];
    setUndoStack((prev) => [...prev, lastCommand]);
    setCommands((prev) => prev.slice(0, -1));
    setDisplayCommands((prev) => prev.slice(0, -1));
  }, [commands]);

  const handleRedo = useCallback(() => {
    if (undoStack.length === 0) return;

    const commandToRedo = undoStack[undoStack.length - 1];
    setCommands((prev) => [...prev, commandToRedo]);
    setDisplayCommands((prev) => [...prev, commandToRedo]);
    setUndoStack((prev) => prev.slice(0, -1));
  }, [undoStack]);

  const handleClear = useCallback(() => {
    if (commands.length === 0) return;

    setUndoStack([...commands]);
    setCommands([]);
    setDisplayCommands([]);
  }, [commands]);

  const handleSnapshot = useCallback(() => {
    const snapshot: Snapshot = {
      id: generateId(),
      boardId,
      timestamp: Date.now(),
      commands: [...commands],
    };
    if (onSnapshotSaved) {
      onSnapshotSaved(snapshot);
    }
    alert("快照已保存！");
  }, [boardId, commands, onSnapshotSaved]);

  const handlePlayback = useCallback(() => {
    if (isReplaying) {
      if (replayIntervalRef.current) {
        clearInterval(replayIntervalRef.current);
        replayIntervalRef.current = null;
      }
      setIsReplaying(false);
      setDisplayCommands([...commands]);
      return;
    }

    if (commands.length === 0) {
      alert("没有绘制历史可以回放！");
      return;
    }

    setIsReplaying(true);
    setDisplayCommands([]);
    setReplayIndex(0);

    let index = 0;
    replayIntervalRef.current = setInterval(() => {
      if (index < commands.length) {
        setDisplayCommands((prev) => [...prev, commands[index]]);
        index++;
        setReplayIndex(index);
      } else {
        if (replayIntervalRef.current) {
          clearInterval(replayIntervalRef.current);
          replayIntervalRef.current = null;
        }
        setIsReplaying(false);
      }
    }, 500);
  }, [isReplaying, commands]);

  useEffect(() => {
    return () => {
      if (replayIntervalRef.current) {
        clearInterval(replayIntervalRef.current);
      }
    };
  }, []);

  return (
    <div className="flex h-screen w-full bg-gray-100">
      <Toolbar
        currentTool={currentTool}
        setCurrentTool={setCurrentTool}
        currentColor={currentColor}
        setCurrentColor={setCurrentColor}
        currentLineWidth={currentLineWidth}
        setCurrentLineWidth={setCurrentLineWidth}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClear}
        onPlayback={handlePlayback}
        onSnapshot={handleSnapshot}
        canUndo={commands.length > 0 && !isReplaying}
        canRedo={undoStack.length > 0 && !isReplaying}
        isReplaying={isReplaying}
      />
      
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-gray-800">在线白板协作</h1>
            <span className="text-sm text-gray-500">白板ID: {boardId}</span>
          </div>
          <div className="flex items-center gap-4">
            {isReplaying && (
              <span className="text-sm text-blue-600">
                回放进度: {replayIndex}/{commands.length}
              </span>
            )}
            <span className="text-sm text-gray-500">
              绘制次数: {commands.length}
            </span>
          </div>
        </div>
        
        <div className="flex-1 p-4 overflow-hidden">
          <WhiteboardCanvas
            commands={displayCommands}
            onDrawCommand={handleDrawCommand}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onClear={handleClear}
            currentTool={currentTool}
            currentColor={currentColor}
            currentLineWidth={currentLineWidth}
            isReplaying={isReplaying}
            userId={userId}
            boardId={boardId}
          />
        </div>
      </div>
    </div>
  );
}
