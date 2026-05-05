import { Server, Socket } from 'socket.io';
import { roomManager } from '../store/roomManager';
import { userManager } from '../store/userManager';
import { User, Message, ClientSocket } from '../types';

export function setupSocketHandlers(io: Server): void {
  io.on('connection', (socket: ClientSocket) => {
    console.log('User connected:', socket.id);

    socket.on('join', (data: { nickname: string; roomId?: string; roomName?: string; roomType?: 'private' | 'group' }) => {
      const { nickname, roomId, roomName, roomType } = data;
      
      let existingUser = userManager.getUserByNickname(nickname);
      
      if (existingUser) {
        userManager.updateUser(existingUser.id, { socketId: socket.id });
        socket.userId = existingUser.id;
      } else {
        existingUser = userManager.createUser(nickname, socket.id);
        socket.userId = existingUser.id;
      }

      if (roomId) {
        const room = roomManager.getRoom(roomId);
        if (room) {
          roomManager.addUserToRoom(roomId, existingUser.id);
          userManager.joinRoom(existingUser.id, roomId);
          socket.join(roomId);
          
          const joinMessage = roomManager.addMessage(roomId, {
            roomId,
            userId: 'system',
            nickname: 'System',
            content: `${nickname} 进入了房间`,
            type: 'system',
          });

          io.to(roomId).emit('message', joinMessage);
          
          const roomUsers = room.userIds
            .map(uid => userManager.getUser(uid))
            .filter((u): u is User => u !== undefined);
          
          io.to(roomId).emit('users_update', roomUsers);
        }
      }

      socket.emit('user_joined', {
        user: existingUser,
        roomId: roomId || null,
      });
    });

    socket.on('create_room', (data: { name: string; type: 'private' | 'group'; nickname: string }, callback) => {
      const { name, type, nickname } = data;
      
      let user = userManager.getUserByNickname(nickname);
      if (!user) {
        user = userManager.createUser(nickname, socket.id);
        socket.userId = user.id;
      } else {
        userManager.updateUser(user.id, { socketId: socket.id });
        socket.userId = user.id;
      }

      const existingRoom = roomManager.getRoomByName(name);
      if (existingRoom) {
        callback({ success: false, error: '房间名称已存在' });
        return;
      }

      const room = roomManager.createRoom(name, type, user.id);
      roomManager.addUserToRoom(room.id, user.id);
      userManager.joinRoom(user.id, room.id);
      socket.join(room.id);

      const welcomeMessage = roomManager.addMessage(room.id, {
        roomId: room.id,
        userId: 'system',
        nickname: 'System',
        content: `欢迎来到 ${name}！`,
        type: 'system',
      });

      io.to(room.id).emit('message', welcomeMessage);

      callback({
        success: true,
        room,
        messages: [welcomeMessage],
      });

      io.emit('rooms_update', roomManager.getAllRooms());
    });

    socket.on('join_room', (data: { roomId: string; nickname: string }, callback) => {
      const { roomId, nickname } = data;
      
      const room = roomManager.getRoom(roomId);
      if (!room) {
        callback({ success: false, error: '房间不存在' });
        return;
      }

      let user = userManager.getUserByNickname(nickname);
      if (!user) {
        user = userManager.createUser(nickname, socket.id);
        socket.userId = user.id;
      } else {
        userManager.updateUser(user.id, { socketId: socket.id });
        socket.userId = user.id;
      }

      if (user.roomId && user.roomId !== roomId) {
        socket.leave(user.roomId);
        roomManager.removeUserFromRoom(user.roomId, user.id);
        
        const leaveMsg = roomManager.addMessage(user.roomId, {
          roomId: user.roomId,
          userId: 'system',
          nickname: 'System',
          content: `${nickname} 离开了房间`,
          type: 'system',
        });
        io.to(user.roomId).emit('message', leaveMsg);

        const oldRoom = roomManager.getRoom(user.roomId);
        if (oldRoom) {
          const roomUsers = oldRoom.userIds
            .map(uid => userManager.getUser(uid))
            .filter((u): u is User => u !== undefined);
          io.to(user.roomId).emit('users_update', roomUsers);
        }
      }

      roomManager.addUserToRoom(roomId, user.id);
      userManager.joinRoom(user.id, roomId);
      socket.join(roomId);

      const joinMessage = roomManager.addMessage(roomId, {
        roomId,
        userId: 'system',
        nickname: 'System',
        content: `${nickname} 进入了房间`,
        type: 'system',
      });

      io.to(roomId).emit('message', joinMessage);

      const messages = roomManager.getMessages(roomId);
      const roomUsers = room.userIds
        .map(uid => userManager.getUser(uid))
        .filter((u): u is User => u !== undefined);

      io.to(roomId).emit('users_update', roomUsers);

      callback({
        success: true,
        room,
        messages,
        users: roomUsers,
        user,
      });
    });

    socket.on('send_message', (data: { roomId: string; content: string; type: 'text' | 'emoji' }, callback) => {
      const { roomId, content, type } = data;
      
      if (!socket.userId) {
        callback({ success: false, error: '未加入房间' });
        return;
      }

      const user = userManager.getUser(socket.userId);
      if (!user) {
        callback({ success: false, error: '用户不存在' });
        return;
      }

      if (user.isMuted) {
        callback({ success: false, error: '你已被禁言' });
        return;
      }

      const spamCheck = userManager.checkSpam(user.id);
      if (spamCheck.isSpam) {
        callback({ 
          success: false, 
          error: `发送过于频繁，请等待 ${Math.ceil(spamCheck.waitTime / 1000)} 秒` 
        });
        return;
      }

      const message = roomManager.addMessage(roomId, {
        roomId,
        userId: user.id,
        nickname: user.nickname,
        content,
        type,
      });

      io.to(roomId).emit('message', message);
      callback({ success: true, message });
    });

    socket.on('mark_read', (data: { roomId: string; messageIds: string[] }) => {
      if (!socket.userId) return;
      
      const { roomId, messageIds } = data;
      for (const messageId of messageIds) {
        roomManager.markMessageAsRead(roomId, messageId, socket.userId);
      }
      
      socket.to(roomId).emit('read_update', {
        userId: socket.userId,
        messageIds,
      });
    });

    socket.on('get_users', (data: { roomId: string }, callback) => {
      const room = roomManager.getRoom(data.roomId);
      if (!room) {
        callback({ success: false, error: '房间不存在' });
        return;
      }

      const users = room.userIds
        .map(uid => userManager.getUser(uid))
        .filter((u): u is User => u !== undefined);

      callback({ success: true, users });
    });

    socket.on('get_messages', (data: { roomId: string; limit?: number }, callback) => {
      const messages = roomManager.getMessages(data.roomId, data.limit || 100);
      callback({ success: true, messages });
    });

    socket.on('mute_user', (data: { roomId: string; targetUserId: string }, callback) => {
      if (!socket.userId) {
        callback({ success: false, error: '未授权' });
        return;
      }

      if (!roomManager.isUserAdmin(data.roomId, socket.userId)) {
        callback({ success: false, error: '只有管理员可以执行此操作' });
        return;
      }

      const targetUser = userManager.getUser(data.targetUserId);
      if (!targetUser) {
        callback({ success: false, error: '用户不存在' });
        return;
      }

      userManager.muteUser(data.targetUserId);
      
      const msg = roomManager.addMessage(data.roomId, {
        roomId: data.roomId,
        userId: 'system',
        nickname: 'System',
        content: `${targetUser.nickname} 已被禁言`,
        type: 'system',
      });

      io.to(data.roomId).emit('message', msg);
      
      const room = roomManager.getRoom(data.roomId);
      if (room) {
        const users = room.userIds
          .map(uid => userManager.getUser(uid))
          .filter((u): u is User => u !== undefined);
        io.to(data.roomId).emit('users_update', users);
      }

      callback({ success: true });
    });

    socket.on('unmute_user', (data: { roomId: string; targetUserId: string }, callback) => {
      if (!socket.userId) {
        callback({ success: false, error: '未授权' });
        return;
      }

      if (!roomManager.isUserAdmin(data.roomId, socket.userId)) {
        callback({ success: false, error: '只有管理员可以执行此操作' });
        return;
      }

      const targetUser = userManager.getUser(data.targetUserId);
      if (!targetUser) {
        callback({ success: false, error: '用户不存在' });
        return;
      }

      userManager.unmuteUser(data.targetUserId);
      
      const msg = roomManager.addMessage(data.roomId, {
        roomId: data.roomId,
        userId: 'system',
        nickname: 'System',
        content: `${targetUser.nickname} 已被解除禁言`,
        type: 'system',
      });

      io.to(data.roomId).emit('message', msg);
      
      const room = roomManager.getRoom(data.roomId);
      if (room) {
        const users = room.userIds
          .map(uid => userManager.getUser(uid))
          .filter((u): u is User => u !== undefined);
        io.to(data.roomId).emit('users_update', users);
      }

      callback({ success: true });
    });

    socket.on('kick_user', (data: { roomId: string; targetUserId: string }, callback) => {
      if (!socket.userId) {
        callback({ success: false, error: '未授权' });
        return;
      }

      if (!roomManager.isUserAdmin(data.roomId, socket.userId)) {
        callback({ success: false, error: '只有管理员可以执行此操作' });
        return;
      }

      const targetUser = userManager.getUser(data.targetUserId);
      if (!targetUser) {
        callback({ success: false, error: '用户不存在' });
        return;
      }

      roomManager.removeUserFromRoom(data.roomId, data.targetUserId);
      userManager.leaveRoom(data.targetUserId);

      const targetSocket = io.sockets.sockets.get(targetUser.socketId);
      if (targetSocket) {
        targetSocket.leave(data.roomId);
        targetSocket.emit('kicked', {
          roomId: data.roomId,
          message: '你已被踢出房间',
        });
      }

      const msg = roomManager.addMessage(data.roomId, {
        roomId: data.roomId,
        userId: 'system',
        nickname: 'System',
        content: `${targetUser.nickname} 已被踢出房间`,
        type: 'system',
      });

      io.to(data.roomId).emit('message', msg);
      
      const room = roomManager.getRoom(data.roomId);
      if (room) {
        const users = room.userIds
          .map(uid => userManager.getUser(uid))
          .filter((u): u is User => u !== undefined);
        io.to(data.roomId).emit('users_update', users);
      }

      callback({ success: true });
    });

    socket.on('send_announcement', (data: { roomId: string; content: string }, callback) => {
      if (!socket.userId) {
        callback({ success: false, error: '未授权' });
        return;
      }

      if (!roomManager.isUserAdmin(data.roomId, socket.userId)) {
        callback({ success: false, error: '只有管理员可以执行此操作' });
        return;
      }

      roomManager.setAnnouncement(data.roomId, data.content);

      const msg = roomManager.addMessage(data.roomId, {
        roomId: data.roomId,
        userId: 'system',
        nickname: '公告',
        content: data.content,
        type: 'announcement',
      });

      io.to(data.roomId).emit('message', msg);
      io.to(data.roomId).emit('announcement_update', {
        roomId: data.roomId,
        announcement: data.content,
      });

      callback({ success: true });
    });

    socket.on('leave_room', (data: { roomId: string }) => {
      if (!socket.userId) return;

      const user = userManager.getUser(socket.userId);
      if (!user) return;

      socket.leave(data.roomId);
      roomManager.removeUserFromRoom(data.roomId, socket.userId);
      userManager.leaveRoom(socket.userId);

      const msg = roomManager.addMessage(data.roomId, {
        roomId: data.roomId,
        userId: 'system',
        nickname: 'System',
        content: `${user.nickname} 离开了房间`,
        type: 'system',
      });

      io.to(data.roomId).emit('message', msg);
      
      const room = roomManager.getRoom(data.roomId);
      if (room) {
        const users = room.userIds
          .map(uid => userManager.getUser(uid))
          .filter((u): u is User => u !== undefined);
        io.to(data.roomId).emit('users_update', users);
      }
    });

    socket.on('get_rooms', (callback) => {
      const rooms = roomManager.getAllRooms();
      callback({ success: true, rooms });
    });

    socket.on('disconnect', () => {
      if (!socket.userId) {
        console.log('User disconnected (no userId):', socket.id);
        return;
      }

      const user = userManager.getUser(socket.userId);
      if (!user || !user.roomId) {
        console.log('User disconnected:', socket.id);
        return;
      }

      const roomId = user.roomId;
      socket.leave(roomId);
      roomManager.removeUserFromRoom(roomId, socket.userId);
      userManager.leaveRoom(socket.userId);

      const msg = roomManager.addMessage(roomId, {
        roomId,
        userId: 'system',
        nickname: 'System',
        content: `${user.nickname} 断开了连接`,
        type: 'system',
      });

      io.to(roomId).emit('message', msg);
      
      const room = roomManager.getRoom(roomId);
      if (room) {
        const users = room.userIds
          .map(uid => userManager.getUser(uid))
          .filter((u): u is User => u !== undefined);
        io.to(roomId).emit('users_update', users);
      }

      console.log('User disconnected:', user.nickname);
    });
  });
}
