export type Role = 'villager' | 'werewolf' | 'seer';

export type GamePhase = 
  | 'waiting'
  | 'night'
  | 'werewolf_turn'
  | 'seer_turn'
  | 'day'
  | 'discussion'
  | 'voting'
  | 'execution'
  | 'game_over';

export type GameResult = 'villagers_win' | 'werewolves_win' | null;

export interface Player {
  id: string;
  name: string;
  role: Role | null;
  isAlive: boolean;
  isHost: boolean;
  hasSpoken: boolean;
  hasVoted: boolean;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  content: string;
  timestamp: number;
  isSystem: boolean;
}

export interface Vote {
  voterId: string;
  targetId: string;
}

export interface Round {
  day: number;
  phase: GamePhase;
  werewolfTarget: string | null;
  seerCheck: string | null;
  seerResult: boolean | null;
  nightDeath: string | null;
  executionTarget: string | null;
  votes: Vote[];
  discussionMessages: ChatMessage[];
}

export interface Room {
  id: string;
  code: string;
  name: string;
  hostId: string;
  players: Player[];
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
  gamePhase: GamePhase;
  currentDay: number;
  rounds: Round[];
  chatHistory: ChatMessage[];
  gameResult: GameResult;
  createdAt: number;
}

export interface CreateRoomRequest {
  playerName: string;
  roomName: string;
  maxPlayers: number;
}

export interface JoinRoomRequest {
  playerName: string;
  roomCode: string;
}

export interface GameActionRequest {
  roomId: string;
  playerId: string;
  action: string;
  targetId?: string;
  message?: string;
}
