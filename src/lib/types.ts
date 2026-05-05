export type ToolType = "pen" | "rectangle" | "circle" | "line" | "text" | "eraser";

export interface Point {
  x: number;
  y: number;
}

export interface DrawCommand {
  id: string;
  type: ToolType;
  color: string;
  lineWidth: number;
  points?: Point[];
  startX?: number;
  startY?: number;
  endX?: number;
  endY?: number;
  text?: string;
  x?: number;
  y?: number;
  userId: string;
  timestamp: number;
  boardId: string;
}

export interface Whiteboard {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  users: string[];
  commands: DrawCommand[];
  snapshots: Snapshot[];
}

export interface Snapshot {
  id: string;
  boardId: string;
  timestamp: number;
  commands: DrawCommand[];
}

export interface User {
  id: string;
  username: string;
  name: string;
  color: string;
}

export interface UserWithPassword extends User {
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  name?: string;
}
