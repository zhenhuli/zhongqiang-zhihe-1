import { v4 as uuidv4 } from 'uuid';
import { User, UserLastMessage } from '../types';

class UserManager {
  private users: Map<string, User> = new Map();
  private userLastMessage: Map<string, UserLastMessage> = new Map();

  createUser(nickname: string, socketId: string): User {
    const id = uuidv4();
    const user: User = {
      id,
      nickname,
      socketId,
      roomId: null,
      isAdmin: false,
      isMuted: false,
      joinTime: Date.now(),
    };
    this.users.set(id, user);
    return user;
  }

  getUser(userId: string): User | undefined {
    return this.users.get(userId);
  }

  getUserBySocketId(socketId: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.socketId === socketId) {
        return user;
      }
    }
    return undefined;
  }

  getUserByNickname(nickname: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.nickname === nickname) {
        return user;
      }
    }
    return undefined;
  }

  updateUser(userId: string, updates: Partial<User>): boolean {
    const user = this.users.get(userId);
    if (!user) return false;
    Object.assign(user, updates);
    return true;
  }

  deleteUser(userId: string): boolean {
    return this.users.delete(userId);
  }

  muteUser(userId: string): boolean {
    return this.updateUser(userId, { isMuted: true });
  }

  unmuteUser(userId: string): boolean {
    return this.updateUser(userId, { isMuted: false });
  }

  joinRoom(userId: string, roomId: string): boolean {
    return this.updateUser(userId, { roomId });
  }

  leaveRoom(userId: string): boolean {
    return this.updateUser(userId, { roomId: null });
  }

  getOnlineUsers(): User[] {
    return Array.from(this.users.values());
  }

  checkSpam(userId: string): { isSpam: boolean; waitTime: number } {
    const now = Date.now();
    const userMsg = this.userLastMessage.get(userId);
    
    if (!userMsg) {
      this.userLastMessage.set(userId, { timestamp: now, count: 1 });
      return { isSpam: false, waitTime: 0 };
    }

    const timeDiff = now - userMsg.timestamp;
    
    if (timeDiff < 1000) {
      if (userMsg.count >= 3) {
        return { isSpam: true, waitTime: 1000 - timeDiff };
      }
      userMsg.count++;
    } else if (timeDiff < 5000) {
      if (userMsg.count >= 8) {
        return { isSpam: true, waitTime: 5000 - timeDiff };
      }
      userMsg.count++;
    } else {
      userMsg.timestamp = now;
      userMsg.count = 1;
    }

    return { isSpam: false, waitTime: 0 };
  }
}

export const userManager = new UserManager();
