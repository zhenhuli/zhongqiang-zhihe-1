import fs from 'fs';
import path from 'path';
import { Room, User, Message } from '../types';

const DATA_DIR = path.join(__dirname, '../../data');

interface StoredData {
  rooms: Room[];
  messages: { [roomId: string]: Message[] };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getFilePath(): string {
  ensureDataDir();
  return path.join(DATA_DIR, 'chat-data.json');
}

export function loadData(): StoredData {
  const filePath = getFilePath();
  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content) as StoredData;
    } catch {
      return { rooms: [], messages: {} };
    }
  }
  return { rooms: [], messages: {} };
}

export function saveData(rooms: Room[], messages: { [roomId: string]: Message[] }): void {
  const filePath = getFilePath();
  const data: StoredData = { rooms, messages };
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
