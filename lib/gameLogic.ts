import { Room, Player, Role, GamePhase, GameResult, Round, Vote, ChatMessage } from '@/types/game';

const ROLE_CONFIG: Record<number, { werewolves: number; seers: number; villagers: number }> = {
  4: { werewolves: 1, seers: 1, villagers: 2 },
  5: { werewolves: 1, seers: 1, villagers: 3 },
  6: { werewolves: 2, seers: 1, villagers: 3 },
  7: { werewolves: 2, seers: 1, villagers: 4 },
  8: { werewolves: 2, seers: 1, villagers: 5 },
  9: { werewolves: 3, seers: 1, villagers: 5 },
  10: { werewolves: 3, seers: 1, villagers: 6 },
  11: { werewolves: 3, seers: 1, villagers: 7 },
  12: { werewolves: 4, seers: 1, villagers: 7 },
};

function generateRoles(playerCount: number): Role[] {
  const config = ROLE_CONFIG[Math.min(playerCount, 12)] || ROLE_CONFIG[4];
  const roles: Role[] = [];
  
  for (let i = 0; i < config.werewolves; i++) roles.push('werewolf');
  for (let i = 0; i < config.seers; i++) roles.push('seer');
  for (let i = 0; i < config.villagers; i++) roles.push('villager');
  
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }
  
  return roles;
}

export function assignRoles(room: Room): Room {
  const alivePlayers = room.players.filter(p => p.isAlive);
  const roles = generateRoles(alivePlayers.length);
  
  const updatedPlayers = room.players.map((player, index) => {
    const aliveIndex = alivePlayers.findIndex(p => p.id === player.id);
    if (aliveIndex !== -1) {
      return { ...player, role: roles[aliveIndex] };
    }
    return player;
  });
  
  return { ...room, players: updatedPlayers };
}

export function createNewRound(day: number): Round {
  return {
    day,
    phase: 'night',
    werewolfTarget: null,
    seerCheck: null,
    seerResult: null,
    nightDeath: null,
    executionTarget: null,
    votes: [],
    discussionMessages: [],
  };
}

export function checkGameResult(room: Room): GameResult {
  const alivePlayers = room.players.filter(p => p.isAlive);
  const aliveWerewolves = alivePlayers.filter(p => p.role === 'werewolf');
  const aliveVillagers = alivePlayers.filter(p => p.role !== 'werewolf');
  
  if (aliveWerewolves.length === 0) {
    return 'villagers_win';
  }
  
  if (aliveWerewolves.length >= aliveVillagers.length) {
    return 'werewolves_win';
  }
  
  return null;
}

export function processNightPhase(room: Room): Room {
  const currentRound = room.rounds[room.rounds.length - 1];
  
  if (currentRound.werewolfTarget) {
    const targetPlayer = room.players.find(p => p.id === currentRound.werewolfTarget);
    if (targetPlayer && targetPlayer.isAlive) {
      return {
        ...room,
        players: room.players.map(p => 
          p.id === currentRound.werewolfTarget ? { ...p, isAlive: false } : p
        ),
        rounds: room.rounds.map((r, i) => 
          i === room.rounds.length - 1 
            ? { ...r, nightDeath: currentRound.werewolfTarget } 
            : r
        ),
      };
    }
  }
  
  return room;
}

export function countVotes(votes: Vote[], players: Player[]): string | null {
  const alivePlayers = players.filter(p => p.isAlive);
  const validVotes = votes.filter(v => 
    alivePlayers.some(p => p.id === v.voterId) &&
    alivePlayers.some(p => p.id === v.targetId)
  );
  
  const voteCounts: Record<string, number> = {};
  for (const vote of validVotes) {
    voteCounts[vote.targetId] = (voteCounts[vote.targetId] || 0) + 1;
  }
  
  const sorted = Object.entries(voteCounts).sort((a, b) => b[1] - a[1]);
  
  if (sorted.length === 0) return null;
  if (sorted.length === 1) return sorted[0][0];
  
  if (sorted[0][1] > sorted[1][1]) {
    return sorted[0][0];
  }
  
  return null;
}

export function advancePhase(room: Room): Room {
  const currentRound = room.rounds[room.rounds.length - 1];
  let newPhase: GamePhase;
  let updatedRoom = { ...room };
  
  switch (room.gamePhase) {
    case 'waiting':
      updatedRoom = assignRoles(updatedRoom);
      updatedRoom.rounds.push(createNewRound(1));
      newPhase = 'night';
      break;
      
    case 'night':
      newPhase = 'werewolf_turn';
      break;
      
    case 'werewolf_turn':
      newPhase = 'seer_turn';
      break;
      
    case 'seer_turn':
      updatedRoom = processNightPhase(updatedRoom);
      newPhase = 'day';
      break;
      
    case 'day':
      newPhase = 'discussion';
      break;
      
    case 'discussion':
      updatedRoom.players = updatedRoom.players.map(p => ({ ...p, hasVoted: false }));
      newPhase = 'voting';
      break;
      
    case 'voting':
      const voteRound = updatedRoom.rounds[updatedRoom.rounds.length - 1];
      const executeTarget = countVotes(voteRound.votes, updatedRoom.players);
      
      if (executeTarget) {
        updatedRoom.players = updatedRoom.players.map(p => 
          p.id === executeTarget ? { ...p, isAlive: false } : p
        );
        updatedRoom.rounds = updatedRoom.rounds.map((r, i) => 
          i === updatedRoom.rounds.length - 1 
            ? { ...r, executionTarget: executeTarget } 
            : r
        );
      }
      
      newPhase = 'execution';
      break;
      
    case 'execution':
      const result = checkGameResult(updatedRoom);
      if (result) {
        updatedRoom.gameResult = result;
        updatedRoom.status = 'finished';
        newPhase = 'game_over';
      } else {
        const newDay = updatedRoom.currentDay + 1;
        updatedRoom.currentDay = newDay;
        updatedRoom.rounds.push(createNewRound(newDay));
        updatedRoom.players = updatedRoom.players.map(p => ({ ...p, hasSpoken: false, hasVoted: false }));
        newPhase = 'night';
      }
      break;
      
    default:
      newPhase = room.gamePhase;
  }
  
  updatedRoom.gamePhase = newPhase;
  return updatedRoom;
}

export function generateSystemMessage(content: string): ChatMessage {
  return {
    id: `sys_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    playerId: 'system',
    playerName: '系统',
    content,
    timestamp: Date.now(),
    isSystem: true,
  };
}
