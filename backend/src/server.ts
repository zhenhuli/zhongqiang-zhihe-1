import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { setupSocketHandlers } from './socket/handlers';
import { roomManager } from './store/roomManager';
import { userManager } from './store/userManager';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:3000', 
      'http://127.0.0.1:3000',
      'http://localhost:3001', 
      'http://127.0.0.1:3001',
      'http://localhost:3002', 
      'http://127.0.0.1:3002',
      'http://localhost:3003', 
      'http://127.0.0.1:3003',
      'http://localhost:3004', 
      'http://127.0.0.1:3004',
    ],
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://127.0.0.1:3000',
    'http://localhost:3001', 
    'http://127.0.0.1:3001',
    'http://localhost:3002', 
    'http://127.0.0.1:3002',
    'http://localhost:3003', 
    'http://127.0.0.1:3003',
    'http://localhost:3004', 
    'http://127.0.0.1:3004',
  ],
  credentials: true,
}));

app.use(express.json());

app.get('/api/rooms', (req, res) => {
  const rooms = roomManager.getAllRooms();
  res.json({ success: true, rooms });
});

app.get('/api/rooms/:roomId', (req, res) => {
  const room = roomManager.getRoom(req.params.roomId);
  if (!room) {
    res.status(404).json({ success: false, error: '房间不存在' });
    return;
  }
  res.json({ success: true, room });
});

app.get('/api/rooms/:roomId/messages', (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 100;
  const messages = roomManager.getMessages(req.params.roomId, limit);
  res.json({ success: true, messages });
});

app.get('/api/rooms/:roomId/users', (req, res) => {
  const room = roomManager.getRoom(req.params.roomId);
  if (!room) {
    res.status(404).json({ success: false, error: '房间不存在' });
    return;
  }
  
  const users = room.userIds
    .map(uid => userManager.getUser(uid))
    .filter(u => u !== undefined);
  
  res.json({ success: true, users });
});

app.post('/api/rooms', (req, res) => {
  const { name, type, creatorNickname } = req.body;
  
  if (!name || !type || !creatorNickname) {
    res.status(400).json({ success: false, error: '缺少必要参数' });
    return;
  }

  const existingRoom = roomManager.getRoomByName(name);
  if (existingRoom) {
    res.status(400).json({ success: false, error: '房间名称已存在' });
    return;
  }

  let creator = userManager.getUserByNickname(creatorNickname);
  if (!creator) {
    creator = userManager.createUser(creatorNickname, 'temp-socket');
  }

  const room = roomManager.createRoom(name, type, creator.id);
  
  res.json({ success: true, room });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

setupSocketHandlers(io);

const PORT = process.env.PORT || 8081;

server.listen(PORT, () => {
  console.log(`Chat server running on port ${PORT}`);
  console.log(`HTTP: http://localhost:${PORT}`);
  console.log(`WebSocket: ws://localhost:${PORT}`);
});
