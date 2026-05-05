import { v4 as uuidv4 } from 'uuid';
import { Room, User, Message } from '../types';
import { loadData, saveData } from './dataStore';

class RoomManager {
  private rooms: Map<string, Room> = new Map();
  private messages: Map<string, Message[]> = new Map();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const data = loadData();
    for (const room of data.rooms) {
      this.rooms.set(room.id, room);
    }
    for (const [roomId, msgs] of Object.entries(data.messages)) {
      this.messages.set(roomId, msgs);
    }
  }

  private saveToStorage(): void {
    const roomsArray = Array.from(this.rooms.values());
    const messagesObj: { [roomId: string]: Message[] } = {};
    for (const [roomId, msgs] of this.messages) {
      messagesObj[roomId] = msgs;
    }
    saveData(roomsArray, messagesObj);
  }

  createRoom(name: string, type: 'private' | 'group', creatorId: string): Room {
    const id = uuidv4();
    const room: Room = {
      id,
      name,
      type,
      creatorId,
      adminIds: [creatorId],
      userIds: [creatorId],
      createdAt: Date.now(),
      announcement: null,
    };
    this.rooms.set(id, room);
    this.messages.set(id, []);
    this.saveToStorage();
    return room;
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getRoomByName(name: string): Room | undefined {
    for (const room of this.rooms.values()) {
      if (room.name === name) {
        return room;
      }
    }
    return undefined;
  }

  getAllRooms(): Room[] {
    return Array.from(this.rooms.values());
  }

  addUserToRoom(roomId: string, userId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;
    if (!room.userIds.includes(userId)) {
      room.userIds.push(userId);
      this.saveToStorage();
    }
    return true;
  }

  removeUserFromRoom(roomId: string, userId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;
    const index = room.userIds.indexOf(userId);
    if (index > -1) {
      room.userIds.splice(index, 1);
      this.saveToStorage();
    }
    return true;
  }

  isUserAdmin(roomId: string, userId: string): boolean {
    const room = this.rooms.get(roomId);
    return room ? room.adminIds.includes(userId) : false;
  }

  addAdmin(roomId: string, userId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room || room.adminIds.includes(userId)) return false;
    room.adminIds.push(userId);
    this.saveToStorage();
    return true;
  }

  setAnnouncement(roomId: string, announcement: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;
    room.announcement = announcement;
    this.saveToStorage();
    return true;
  }

  addMessage(roomId: string, message: Omit<Message, 'id' | 'timestamp' | 'readBy'>): Message {
    const msg: Message = {
      ...message,
      id: uuidv4(),
      timestamp: Date.now(),
      readBy: [message.userId],
    };
    const msgs = this.messages.get(roomId) || [];
    msgs.push(msg);
    if (msgs.length > 1000) {
      msgs.shift();
    }
    this.messages.set(roomId, msgs);
    this.saveToStorage();
    return msg;
  }

  getMessages(roomId: string, limit: number = 100): Message[] {
    const msgs = this.messages.get(roomId) || [];
    return msgs.slice(-limit);
  }

  markMessageAsRead(roomId: string, messageId: string, userId: string): boolean {
    const msgs = this.messages.get(roomId);
    if (!msgs) return false;
    const msg = msgs.find(m => m.id === messageId);
    if (!msg || msg.readBy.includes(userId)) return false;
    msg.readBy.push(userId);
    this.saveToStorage();
    return true;
  }

  deleteRoom(roomId: string): boolean {
    const deleted = this.rooms.delete(roomId);
    if (deleted) {
      this.messages.delete(roomId);
      this.saveToStorage();
    }
    return deleted;
  }
}

export const roomManager = new RoomManager();
