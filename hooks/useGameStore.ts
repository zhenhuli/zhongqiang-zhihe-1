'use client';

import { useState, useCallback } from 'react';
import { Room, Player, ChatMessage, Role, GamePhase } from '@/types/game';

export interface GameState {
  room: Room | null;
  playerId: string | null;
  playerName: string | null;
  myRole: Role | null;
  isHost: boolean;
  showRoleReveal: boolean;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  selectedPlayerId: string | null;
  seerResult: { targetName: string; isWerewolf: boolean } | null;
}

const initialState: GameState = {
  room: null,
  playerId: null,
  playerName: null,
  myRole: null,
  isHost: false,
  showRoleReveal: false,
  toast: null,
  selectedPlayerId: null,
  seerResult: null,
};

export function useGameStore() {
  const [state, setState] = useState<GameState>(initialState);
  
  const setRoom = useCallback((room: Room | null) => {
    setState(prev => ({ ...prev, room }));
  }, []);
  
  const setPlayer = useCallback((playerId: string, playerName: string) => {
    setState(prev => ({ ...prev, playerId, playerName }));
  }, []);
  
  const setMyRole = useCallback((role: Role | null) => {
    setState(prev => ({ ...prev, myRole: role }));
  }, []);
  
  const setIsHost = useCallback((isHost: boolean) => {
    setState(prev => ({ ...prev, isHost }));
  }, []);
  
  const setShowRoleReveal = useCallback((show: boolean) => {
    setState(prev => ({ ...prev, showRoleReveal: show }));
  }, []);
  
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setState(prev => ({ ...prev, toast: { message, type } }));
  }, []);
  
  const hideToast = useCallback(() => {
    setState(prev => ({ ...prev, toast: null }));
  }, []);
  
  const setSelectedPlayerId = useCallback((playerId: string | null) => {
    setState(prev => ({ ...prev, selectedPlayerId: playerId }));
  }, []);
  
  const setSeerResult = useCallback((result: { targetName: string; isWerewolf: boolean } | null) => {
    setState(prev => ({ ...prev, seerResult: result }));
  }, []);
  
  const reset = useCallback(() => {
    setState(initialState);
  }, []);
  
  const updateFromRoom = useCallback((room: Room, playerId: string) => {
    const player = room.players.find(p => p.id === playerId);
    setState(prev => ({
      ...prev,
      room,
      isHost: player?.isHost || false,
      myRole: player?.role || prev.myRole,
    }));
  }, []);
  
  return {
    ...state,
    setRoom,
    setPlayer,
    setMyRole,
    setIsHost,
    setShowRoleReveal,
    showToast,
    hideToast,
    setSelectedPlayerId,
    setSeerResult,
    reset,
    updateFromRoom,
  };
}
