import { Room, Player, ChatMessage, Vote, GamePhase } from '@/types/game';
import { generateSystemMessage } from '@/lib/gameLogic';

const rooms: Map<string, Room> = new Map();
const roomCodeToId: Map<string, string> = new Map();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code: string;
  do {
    code = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (roomCodeToId.has(code));
  return code;
}

function generatePlayerId(): string {
  return `p_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function createRoom(playerName: string, roomName: string, maxPlayers: number): { room: Room; playerId: string } {
  const roomId = `room_${Date.now()}`;
  const roomCode = generateRoomCode();
  const playerId = generatePlayerId();
  
  const player: Player = {
    id: playerId,
    name: playerName,
    role: null,
    isAlive: true,
    isHost: true,
    hasSpoken: false,
    hasVoted: false,
  };
  
  const room: Room = {
    id: roomId,
    code: roomCode,
    name: roomName,
    hostId: playerId,
    players: [player],
    maxPlayers: Math.max(4, Math.min(12, maxPlayers)),
    status: 'waiting',
    gamePhase: 'waiting',
    currentDay: 0,
    rounds: [],
    chatHistory: [generateSystemMessage('房间已创建，等待玩家加入...')],
    gameResult: null,
    createdAt: Date.now(),
  };
  
  rooms.set(roomId, room);
  roomCodeToId.set(roomCode, roomId);
  
  return { room, playerId };
}

export function joinRoom(playerName: string, roomCode: string): { room: Room; playerId: string } | null {
  const roomId = roomCodeToId.get(roomCode.toUpperCase());
  if (!roomId) return null;
  
  const room = rooms.get(roomId);
  if (!room) return null;
  
  if (room.status !== 'waiting') return null;
  if (room.players.length >= room.maxPlayers) return null;
  
  if (room.players.some(p => p.name === playerName)) {
    return null;
  }
  
  const playerId = generatePlayerId();
  const player: Player = {
    id: playerId,
    name: playerName,
    role: null,
    isAlive: true,
    isHost: false,
    hasSpoken: false,
    hasVoted: false,
  };
  
  const updatedRoom: Room = {
    ...room,
    players: [...room.players, player],
    chatHistory: [...room.chatHistory, generateSystemMessage(`${playerName} 加入了房间`)],
  };
  
  rooms.set(roomId, updatedRoom);
  
  return { room: updatedRoom, playerId };
}

export function getRoom(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

export function getRoomByCode(roomCode: string): Room | undefined {
  const roomId = roomCodeToId.get(roomCode.toUpperCase());
  return roomId ? rooms.get(roomId) : undefined;
}

export function updateRoom(roomId: string, room: Room): void {
  rooms.set(roomId, room);
}

export function addChatMessage(roomId: string, message: ChatMessage): Room | undefined {
  const room = rooms.get(roomId);
  if (!room) return undefined;
  
  const updatedRoom = {
    ...room,
    chatHistory: [...room.chatHistory, message],
  };
  
  rooms.set(roomId, updatedRoom);
  return updatedRoom;
}

export function addVote(roomId: string, vote: Vote): Room | undefined {
  const room = rooms.get(roomId);
  if (!room || room.rounds.length === 0) return undefined;
  
  const currentRoundIndex = room.rounds.length - 1;
  const updatedRounds = room.rounds.map((r, i) => {
    if (i === currentRoundIndex) {
      const existingVoteIndex = r.votes.findIndex(v => v.voterId === vote.voterId);
      if (existingVoteIndex !== -1) {
        const updatedVotes = [...r.votes];
        updatedVotes[existingVoteIndex] = vote;
        return { ...r, votes: updatedVotes };
      }
      return { ...r, votes: [...r.votes, vote] };
    }
    return r;
  });
  
  const updatedPlayers = room.players.map(p => 
    p.id === vote.voterId ? { ...p, hasVoted: true } : p
  );
  
  const updatedRoom = { ...room, rounds: updatedRounds, players: updatedPlayers };
  rooms.set(roomId, updatedRoom);
  return updatedRoom;
}

export function setWerewolfTarget(roomId: string, targetId: string): Room | undefined {
  const room = rooms.get(roomId);
  if (!room || room.rounds.length === 0) return undefined;
  
  const currentRoundIndex = room.rounds.length - 1;
  const updatedRounds = room.rounds.map((r, i) => {
    if (i === currentRoundIndex) {
      return { ...r, werewolfTarget: targetId };
    }
    return r;
  });
  
  const updatedRoom = { ...room, rounds: updatedRounds };
  rooms.set(roomId, updatedRoom);
  return updatedRoom;
}

export function setSeerCheck(roomId: string, targetId: string, isWerewolf: boolean): Room | undefined {
  const room = rooms.get(roomId);
  if (!room || room.rounds.length === 0) return undefined;
  
  const currentRoundIndex = room.rounds.length - 1;
  const updatedRounds = room.rounds.map((r, i) => {
    if (i === currentRoundIndex) {
      return { ...r, seerCheck: targetId, seerResult: isWerewolf };
    }
    return r;
  });
  
  const updatedRoom = { ...room, rounds: updatedRounds };
  rooms.set(roomId, updatedRoom);
  return updatedRoom;
}

export function leaveRoom(roomId: string, playerId: string): Room | undefined {
  const room = rooms.get(roomId);
  if (!room) return undefined;
  
  const player = room.players.find(p => p.id === playerId);
  if (!player) return undefined;
  
  if (room.status === 'waiting') {
    const updatedPlayers = room.players.filter(p => p.id !== playerId);
    
    if (updatedPlayers.length === 0) {
      rooms.delete(roomId);
      roomCodeToId.delete(room.code);
      return undefined;
    }
    
    let newHostId = room.hostId;
    if (player.isHost && updatedPlayers.length > 0) {
      newHostId = updatedPlayers[0].id;
    }
    
    const updatedRoom: Room = {
      ...room,
      players: updatedPlayers.map(p => 
        p.id === newHostId ? { ...p, isHost: true } : p
      ),
      hostId: newHostId,
      chatHistory: [...room.chatHistory, generateSystemMessage(`${player.name} 离开了房间`)],
    };
    
    rooms.set(roomId, updatedRoom);
    return updatedRoom;
  }
  
  return room;
}
