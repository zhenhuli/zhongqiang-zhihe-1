import { Whiteboard, DrawCommand, Snapshot, User, UserWithPassword, RegisterRequest } from "./types";

const generateId = () => Math.random().toString(36).substr(2, 9);

const hashPassword = (password: string): string => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
};

class WhiteboardStore {
  private whiteboards: Map<string, Whiteboard> = new Map();
  private users: Map<string, UserWithPassword> = new Map();
  private usernameToId: Map<string, string> = new Map();
  private snapshots: Map<string, Snapshot[]> = new Map();
  private userColors = [
    "#EF4444",
    "#F97316",
    "#EAB308",
    "#22C55E",
    "#3B82F6",
    "#8B5CF6",
    "#EC4899",
    "#14B8A6",
  ];
  private colorIndex = 0;

  createWhiteboard(name: string): Whiteboard {
    const id = generateId();
    const now = Date.now();
    const whiteboard: Whiteboard = {
      id,
      name,
      createdAt: now,
      updatedAt: now,
      users: [],
      commands: [],
      snapshots: [],
    };
    this.whiteboards.set(id, whiteboard);
    this.snapshots.set(id, []);
    return whiteboard;
  }

  getWhiteboard(id: string): Whiteboard | undefined {
    return this.whiteboards.get(id);
  }

  getAllWhiteboards(): Whiteboard[] {
    return Array.from(this.whiteboards.values());
  }

  addCommand(boardId: string, command: DrawCommand): boolean {
    const board = this.whiteboards.get(boardId);
    if (!board) return false;

    board.commands.push(command);
    board.updatedAt = Date.now();
    return true;
  }

  getCommands(boardId: string, fromTimestamp?: number): DrawCommand[] {
    const board = this.whiteboards.get(boardId);
    if (!board) return [];

    if (fromTimestamp) {
      return board.commands.filter((cmd) => cmd.timestamp > fromTimestamp);
    }
    return [...board.commands];
  }

  registerUser(request: RegisterRequest): User | null {
    if (this.usernameToId.has(request.username)) {
      return null;
    }

    const id = generateId();
    const color = this.userColors[this.colorIndex % this.userColors.length];
    this.colorIndex++;

    const user: UserWithPassword = {
      id,
      username: request.username,
      name: request.name || request.username,
      color,
      password: hashPassword(request.password),
    };

    this.users.set(id, user);
    this.usernameToId.set(request.username, id);

    return {
      id: user.id,
      username: user.username,
      name: user.name,
      color: user.color,
    };
  }

  loginUser(username: string, password: string): User | null {
    const userId = this.usernameToId.get(username);
    if (!userId) {
      return null;
    }

    const user = this.users.get(userId);
    if (!user) {
      return null;
    }

    const hashedPassword = hashPassword(password);
    if (user.password !== hashedPassword) {
      return null;
    }

    return {
      id: user.id,
      username: user.username,
      name: user.name,
      color: user.color,
    };
  }

  getUser(id: string): User | undefined {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    return {
      id: user.id,
      username: user.username,
      name: user.name,
      color: user.color,
    };
  }

  getUserByUsername(username: string): User | undefined {
    const userId = this.usernameToId.get(username);
    if (!userId) return undefined;
    
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    return {
      id: user.id,
      username: user.username,
      name: user.name,
      color: user.color,
    };
  }

  joinBoard(boardId: string, userId: string): boolean {
    const board = this.whiteboards.get(boardId);
    const user = this.users.get(userId);
    
    if (!board || !user) return false;
    
    if (!board.users.includes(userId)) {
      board.users.push(userId);
    }
    return true;
  }

  leaveBoard(boardId: string, userId: string): boolean {
    const board = this.whiteboards.get(boardId);
    if (!board) return false;
    
    board.users = board.users.filter((id) => id !== userId);
    return true;
  }

  saveSnapshot(boardId: string): Snapshot | undefined {
    const board = this.whiteboards.get(boardId);
    if (!board) return undefined;

    const snapshot: Snapshot = {
      id: generateId(),
      boardId,
      timestamp: Date.now(),
      commands: [...board.commands],
    };

    const boardSnapshots = this.snapshots.get(boardId) || [];
    boardSnapshots.push(snapshot);
    this.snapshots.set(boardId, boardSnapshots);
    
    board.snapshots.push(snapshot);
    
    return snapshot;
  }

  getSnapshots(boardId: string): Snapshot[] {
    return this.snapshots.get(boardId) || [];
  }

  getSnapshot(boardId: string, snapshotId: string): Snapshot | undefined {
    const snapshots = this.snapshots.get(boardId) || [];
    return snapshots.find((s) => s.id === snapshotId);
  }

  clearBoard(boardId: string): boolean {
    const board = this.whiteboards.get(boardId);
    if (!board) return false;
    
    board.commands = [];
    board.updatedAt = Date.now();
    return true;
  }
}

export const store = new WhiteboardStore();
