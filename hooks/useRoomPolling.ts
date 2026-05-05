'use client';

import { useEffect, useRef } from 'react';

interface UseRoomPollingOptions {
  roomId: string | null;
  enabled: boolean;
  onUpdate: (room: any) => void;
  interval?: number;
}

export function useRoomPolling({
  roomId,
  enabled,
  onUpdate,
  interval = 2000,
}: UseRoomPollingOptions) {
  const lastUpdateRef = useRef<number>(0);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  
  const fetchRoom = async () => {
    if (!roomId) return;
    
    try {
      const response = await fetch(`/api/rooms/${roomId}`);
      const data = await response.json();
      
      if (data.success && data.room) {
        const currentUpdate = data.room.chatHistory.length;
        if (currentUpdate !== lastUpdateRef.current) {
          lastUpdateRef.current = currentUpdate;
          onUpdate(data.room);
        }
      }
    } catch (error) {
      console.error('Polling error:', error);
    }
  };
  
  useEffect(() => {
    if (enabled && roomId) {
      fetchRoom();
      
      pollingRef.current = setInterval(fetchRoom, interval);
      
      return () => {
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
        }
      };
    }
  }, [enabled, roomId, interval, onUpdate]);
  
  const refreshNow = async () => {
    await fetchRoom();
  };
  
  return { refreshNow };
}
