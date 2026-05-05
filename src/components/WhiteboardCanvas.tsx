"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { DrawCommand, ToolType, Point } from "@/lib/types";

interface WhiteboardCanvasProps {
  commands: DrawCommand[];
  onDrawCommand: (command: DrawCommand) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  currentTool: ToolType;
  currentColor: string;
  currentLineWidth: number;
  isReplaying: boolean;
  userId: string;
  boardId: string;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export default function WhiteboardCanvas({
  commands,
  onDrawCommand,
  onUndo,
  onRedo,
  onClear,
  currentTool,
  currentColor,
  currentLineWidth,
  isReplaying,
  userId,
  boardId,
}: WhiteboardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [textInput, setTextInput] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [textValue, setTextValue] = useState("");

  const getCanvasContext = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext("2d");
  }, []);

  const drawCommand = useCallback((ctx: CanvasRenderingContext2D, command: DrawCommand) => {
    ctx.strokeStyle = command.color;
    ctx.fillStyle = command.color;
    ctx.lineWidth = command.lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    switch (command.type) {
      case "pen":
        if (command.points && command.points.length > 0) {
          ctx.beginPath();
          ctx.moveTo(command.points[0].x, command.points[0].y);
          for (let i = 1; i < command.points.length; i++) {
            ctx.lineTo(command.points[i].x, command.points[i].y);
          }
          ctx.stroke();
        }
        break;

      case "rectangle":
        if (
          command.startX !== undefined &&
          command.startY !== undefined &&
          command.endX !== undefined &&
          command.endY !== undefined
        ) {
          ctx.beginPath();
          ctx.strokeRect(
            command.startX,
            command.startY,
            command.endX - command.startX,
            command.endY - command.startY
          );
        }
        break;

      case "circle":
        if (
          command.startX !== undefined &&
          command.startY !== undefined &&
          command.endX !== undefined &&
          command.endY !== undefined
        ) {
          const radiusX = Math.abs(command.endX - command.startX) / 2;
          const radiusY = Math.abs(command.endY - command.startY) / 2;
          const centerX = command.startX + (command.endX - command.startX) / 2;
          const centerY = command.startY + (command.endY - command.startY) / 2;
          
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
          ctx.stroke();
        }
        break;

      case "line":
        if (
          command.startX !== undefined &&
          command.startY !== undefined &&
          command.endX !== undefined &&
          command.endY !== undefined
        ) {
          ctx.beginPath();
          ctx.moveTo(command.startX, command.startY);
          ctx.lineTo(command.endX, command.endY);
          ctx.stroke();
        }
        break;

      case "text":
        if (command.text && command.x !== undefined && command.y !== undefined) {
          ctx.font = `${command.lineWidth * 5}px Arial`;
          ctx.fillText(command.text, command.x, command.y);
        }
        break;

      case "eraser":
        if (command.points && command.points.length > 0) {
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.moveTo(command.points[0].x, command.points[0].y);
          for (let i = 1; i < command.points.length; i++) {
            ctx.lineTo(command.points[i].x, command.points[i].y);
          }
          ctx.lineWidth = command.lineWidth * 3;
          ctx.stroke();
          ctx.globalCompositeOperation = "source-over";
        }
        break;
    }
  }, []);

  const redrawCanvas = useCallback(() => {
    const ctx = getCanvasContext();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    commands.forEach((command) => {
      drawCommand(ctx, command);
    });
  }, [commands, getCanvasContext, drawCommand]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        redrawCanvas();
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [redrawCanvas]);

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isReplaying) return;

    const pos = getMousePos(e);

    if (currentTool === "text") {
      setTextInput({ x: pos.x, y: pos.y, visible: true });
      setTextValue("");
      return;
    }

    setIsDrawing(true);
    setStartPoint(pos);

    if (currentTool === "pen" || currentTool === "eraser") {
      setCurrentPath([pos]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || isReplaying) return;

    const pos = getMousePos(e);

    if (currentTool === "pen" || currentTool === "eraser") {
      setCurrentPath((prev) => [...prev, pos]);

      const ctx = getCanvasContext();
      if (ctx && currentPath.length > 0) {
        ctx.strokeStyle = currentTool === "eraser" ? "white" : currentColor;
        ctx.lineWidth = currentTool === "eraser" ? currentLineWidth * 3 : currentLineWidth;
        ctx.lineCap = "round";
        ctx.globalCompositeOperation = currentTool === "eraser" ? "destination-out" : "source-over";

        ctx.beginPath();
        ctx.moveTo(currentPath[currentPath.length - 1].x, currentPath[currentPath.length - 1].y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        ctx.globalCompositeOperation = "source-over";
      }
    } else if (currentTool === "rectangle" || currentTool === "circle" || currentTool === "line") {
      redrawCanvas();
      const ctx = getCanvasContext();
      if (ctx && startPoint) {
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentLineWidth;
        ctx.lineCap = "round";

        if (currentTool === "rectangle") {
          ctx.strokeRect(startPoint.x, startPoint.y, pos.x - startPoint.x, pos.y - startPoint.y);
        } else if (currentTool === "circle") {
          const radiusX = Math.abs(pos.x - startPoint.x) / 2;
          const radiusY = Math.abs(pos.y - startPoint.y) / 2;
          const centerX = startPoint.x + (pos.x - startPoint.x) / 2;
          const centerY = startPoint.y + (pos.y - startPoint.y) / 2;
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
          ctx.stroke();
        } else if (currentTool === "line") {
          ctx.beginPath();
          ctx.moveTo(startPoint.x, startPoint.y);
          ctx.lineTo(pos.x, pos.y);
          ctx.stroke();
        }
      }
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || isReplaying) return;

    const pos = getMousePos(e);
    setIsDrawing(false);

    let command: DrawCommand | null = null;

    if (currentTool === "pen" || currentTool === "eraser") {
      if (currentPath.length > 0) {
        command = {
          id: generateId(),
          type: currentTool,
          color: currentColor,
          lineWidth: currentLineWidth,
          points: [...currentPath],
          userId,
          timestamp: Date.now(),
          boardId,
        };
      }
    } else if (
      (currentTool === "rectangle" || currentTool === "circle" || currentTool === "line") &&
      startPoint
    ) {
      command = {
        id: generateId(),
        type: currentTool,
        color: currentColor,
        lineWidth: currentLineWidth,
        startX: startPoint.x,
        startY: startPoint.y,
        endX: pos.x,
        endY: pos.y,
        userId,
        timestamp: Date.now(),
        boardId,
      };
    }

    if (command) {
      onDrawCommand(command);
    }

    setCurrentPath([]);
    setStartPoint(null);
    redrawCanvas();
  };

  const handleTextSubmit = () => {
    if (!textValue.trim()) {
      setTextInput({ ...textInput, visible: false });
      return;
    }

    const command: DrawCommand = {
      id: generateId(),
      type: "text",
      color: currentColor,
      lineWidth: currentLineWidth,
      text: textValue,
      x: textInput.x,
      y: textInput.y,
      userId,
      timestamp: Date.now(),
      boardId,
    };

    onDrawCommand(command);
    setTextInput({ ...textInput, visible: false });
    setTextValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleTextSubmit();
    } else if (e.key === "Escape") {
      setTextInput({ ...textInput, visible: false });
      setTextValue("");
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z") {
          e.preventDefault();
          if (e.shiftKey) {
            onRedo();
          } else {
            onUndo();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onUndo, onRedo]);

  return (
    <div className="relative w-full h-full bg-white border border-gray-200 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      
      {textInput.visible && (
        <div
          className="absolute"
          style={{ left: textInput.x, top: textInput.y }}
        >
          <input
            type="text"
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            onBlur={handleTextSubmit}
            onKeyDown={handleKeyDown}
            className="px-2 py-1 border border-blue-500 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            style={{
              color: currentColor,
              fontSize: `${currentLineWidth * 5}px`,
              minWidth: "100px",
            }}
            autoFocus
            placeholder="输入文字..."
          />
        </div>
      )}

      {isReplaying && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-4 py-2 rounded-full text-sm">
          正在回放历史...
        </div>
      )}
    </div>
  );
}
