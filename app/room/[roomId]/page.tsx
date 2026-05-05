'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGameStore } from '@/hooks/useGameStore';
import { useRoomPolling } from '@/hooks/useRoomPolling';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PlayerCard from '@/components/ui/PlayerCard';
import PhaseIndicator from '@/components/ui/PhaseIndicator';
import RoleReveal from '@/components/ui/RoleReveal';
import ChatMessage from '@/components/ui/ChatMessage';
import Toast from '@/components/ui/Toast';
import { Room, Player, GamePhase } from '@/types/game';

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [chatInput, setChatInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [hasShownRole, setHasShownRole] = useState(false);
  
  const {
    room,
    playerId,
    playerName,
    myRole,
    isHost,
    showRoleReveal,
    toast,
    selectedPlayerId,
    seerResult,
    setRoom,
    setPlayer,
    setShowRoleReveal,
    showToast,
    hideToast,
    setSelectedPlayerId,
    setSeerResult,
    reset,
    updateFromRoom,
  } = useGameStore();
  
  const roomId = typeof params.roomId === 'string' ? params.roomId : '';
  
  const handleRoomUpdate = useCallback((newRoom: Room) => {
    setRoom(newRoom);
    
    if (playerId) {
      const player = newRoom.players.find(p => p.id === playerId);
      if (player && player.role && !hasShownRole && newRoom.status === 'playing') {
        setHasShownRole(true);
        setShowRoleReveal(true);
      }
    }
  }, [playerId, hasShownRole, setRoom, setShowRoleReveal]);
  
  const { refreshNow } = useRoomPolling({
    roomId,
    enabled: !!roomId && !!playerId,
    onUpdate: handleRoomUpdate,
  });
  
  useEffect(() => {
    const initRoom = async () => {
      if (!roomId) {
        router.push('/');
        return;
      }
      
      const storedPlayerId = localStorage.getItem('playerId');
      const storedPlayerName = localStorage.getItem('playerName');
      
      if (!storedPlayerId) {
        showToast('请先加入房间', 'error');
        router.push('/');
        return;
      }
      
      setPlayer(storedPlayerId, storedPlayerName || '');
      
      try {
        const response = await fetch(`/api/rooms/${roomId}`);
        const data = await response.json();
        
        if (data.success) {
          updateFromRoom(data.room, storedPlayerId);
          
          const player = data.room.players.find((p: Player) => p.id === storedPlayerId);
          if (player && player.role && data.room.status === 'playing') {
            setHasShownRole(true);
          }
        } else {
          showToast('房间不存在', 'error');
          router.push('/');
        }
      } catch (error) {
        showToast('加载房间失败', 'error');
        router.push('/');
      }
    };
    
    initRoom();
  }, [roomId, router, setPlayer, updateFromRoom, showToast]);
  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room?.chatHistory]);
  
  const handleStartGame = async () => {
    if (!roomId || !playerId) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/rooms/${roomId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        updateFromRoom(data.room, playerId);
        showToast('游戏开始！', 'success');
      } else {
        showToast(data.error || '开始失败', 'error');
      }
    } catch (error) {
      showToast('网络错误', 'error');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleAdvancePhase = async () => {
    if (!roomId || !playerId) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/rooms/${roomId}/phase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        updateFromRoom(data.room, playerId);
        setSelectedPlayerId(null);
      } else {
        showToast(data.error || '操作失败', 'error');
      }
    } catch (error) {
      showToast('网络错误', 'error');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleSendMessage = async () => {
    if (!chatInput.trim() || !roomId || !playerId || !playerName) return;
    
    const content = chatInput.trim();
    setChatInput('');
    
    try {
      const response = await fetch(`/api/rooms/${roomId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          playerName,
          content,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        updateFromRoom(data.room, playerId);
      } else {
        showToast(data.error || '发送失败', 'error');
        setChatInput(content);
      }
    } catch (error) {
      showToast('发送失败', 'error');
      setChatInput(content);
    }
  };
  
  const handleSelectPlayer = (targetId: string) => {
    if (!room) return;
    
    const target = room.players.find(p => p.id === targetId);
    if (!target?.isAlive) {
      showToast('该玩家已死亡', 'error');
      return;
    }
    
    setSelectedPlayerId(targetId);
  };
  
  const handleWerewolfKill = async () => {
    if (!selectedPlayerId || !roomId || !playerId) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/rooms/${roomId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          action: 'werewolf_kill',
          targetId: selectedPlayerId,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        updateFromRoom(data.room, playerId);
        showToast('已选择击杀目标', 'success');
      } else {
        showToast(data.error || '操作失败', 'error');
      }
    } catch (error) {
      showToast('网络错误', 'error');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleSeerCheck = async () => {
    if (!selectedPlayerId || !roomId || !playerId) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/rooms/${roomId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          action: 'seer_check',
          targetId: selectedPlayerId,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        updateFromRoom(data.room, playerId);
        setSeerResult({
          targetName: data.targetName,
          isWerewolf: data.isWerewolf,
        });
        showToast(
          data.isWerewolf ? `${data.targetName} 是狼人！🐺` : `${data.targetName} 是好人！👨‍🌾`,
          data.isWerewolf ? 'error' : 'success'
        );
      } else {
        showToast(data.error || '操作失败', 'error');
      }
    } catch (error) {
      showToast('网络错误', 'error');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleVote = async () => {
    if (!selectedPlayerId || !roomId || !playerId) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`/api/rooms/${roomId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voterId: playerId,
          targetId: selectedPlayerId,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        updateFromRoom(data.room, playerId);
        showToast('投票成功', 'success');
      } else {
        showToast(data.error || '投票失败', 'error');
      }
    } catch (error) {
      showToast('网络错误', 'error');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleLeaveRoom = async () => {
    if (!roomId || !playerId) return;
    
    try {
      await fetch(`/api/rooms/${roomId}?playerId=${playerId}`, {
        method: 'DELETE',
      });
    } catch (error) {
      // ignore
    }
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('playerId');
      localStorage.removeItem('playerName');
    }
    
    reset();
    router.push('/');
  };
  
  const me = room?.players.find(p => p.id === playerId);
  const canChat = room && (
    room.gamePhase === 'discussion' ||
    room.gamePhase === 'waiting' ||
    (room.gamePhase === 'werewolf_turn' && myRole === 'werewolf') ||
    (room.gamePhase === 'seer_turn' && myRole === 'seer') ||
    !me?.isAlive
  );
  
  const getActionButton = () => {
    if (!room || !me) return null;
    
    if (room.gamePhase === 'waiting') {
      if (isHost) {
        return (
          <Button
            fullWidth
            size="lg"
            onClick={handleStartGame}
            disabled={actionLoading || room.players.length < 4}
          >
            {actionLoading ? '加载中...' : room.players.length < 4 ? '需要至少4名玩家' : '开始游戏'}
          </Button>
        );
      }
      return (
        <div className="text-center text-[#a0aec0] text-sm">
          等待房主开始游戏...
        </div>
      );
    }
    
    if (room.gamePhase === 'game_over') {
      return (
        <Button
          fullWidth
          size="lg"
          onClick={handleLeaveRoom}
        >
          返回首页
        </Button>
      );
    }
    
    const buttons: React.ReactNode[] = [];
    
    if (isHost) {
      buttons.push(
        <Button
          key="advance"
          fullWidth
          size="lg"
          variant="outline"
          onClick={handleAdvancePhase}
          disabled={actionLoading}
          className="mb-2"
        >
          {actionLoading ? '处理中...' : '推进阶段 →'}
        </Button>
      );
    }
    
    if (room.gamePhase === 'werewolf_turn' && myRole === 'werewolf' && me.isAlive) {
      buttons.push(
        <Button
          key="kill"
          fullWidth
          size="lg"
          onClick={handleWerewolfKill}
          disabled={actionLoading || !selectedPlayerId}
        >
          {actionLoading ? '处理中...' : selectedPlayerId ? '确认击杀 🗡️' : '请选择击杀目标'}
        </Button>
      );
    }
    
    if (room.gamePhase === 'seer_turn' && myRole === 'seer' && me.isAlive) {
      buttons.push(
        <Button
          key="check"
          fullWidth
          size="lg"
          onClick={handleSeerCheck}
          disabled={actionLoading || !selectedPlayerId}
        >
          {actionLoading ? '处理中...' : selectedPlayerId ? '确认查验 🔮' : '请选择查验目标'}
        </Button>
      );
    }
    
    if (room.gamePhase === 'voting' && me.isAlive && !me.hasVoted) {
      buttons.push(
        <Button
          key="vote"
          fullWidth
          size="lg"
          onClick={handleVote}
          disabled={actionLoading || !selectedPlayerId}
        >
          {actionLoading ? '处理中...' : selectedPlayerId ? '确认投票 🗳️' : '请选择投票目标'}
        </Button>
      );
    }
    
    if (room.gamePhase === 'voting' && me.hasVoted) {
      buttons.push(
        <div key="voted" className="text-center text-[#4ade80] text-sm py-3">
          ✓ 已完成投票
        </div>
      );
    }
    
    return buttons.length > 0 ? <>{buttons}</> : null;
  };
  
  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-[#a0aec0]">
          <div className="text-4xl mb-4">⏳</div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col p-4 safe-area-inset">
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={hideToast} />
      )}
      
      {showRoleReveal && myRole && (
        <RoleReveal
          role={myRole}
          onClose={() => setShowRoleReveal(false)}
        />
      )}
      
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handleLeaveRoom}
          className="text-[#a0aec0] hover:text-white transition-colors flex items-center gap-1"
        >
          ← 退出
        </button>
        
        <div className="flex items-center gap-2">
          <span className="text-[#a0aec0] text-sm">房间号:</span>
          <span className="text-[#e94560] font-mono font-bold text-lg">{room.code}</span>
        </div>
      </div>
      
      <div className="mb-4">
        <PhaseIndicator phase={room.gamePhase} currentDay={room.currentDay} />
      </div>
      
      {myRole && room.status === 'playing' && (
        <div className="mb-4 p-3 rounded-xl bg-[#16213e] border border-[#2d3748] flex items-center gap-3">
          <span className="text-2xl">
            {myRole === 'villager' ? '👨‍🌾' : myRole === 'werewolf' ? '🐺' : '🔮'}
          </span>
          <div>
            <p className="text-sm text-[#a0aec0]">我的身份</p>
            <p className="text-white font-medium">
              {myRole === 'villager' ? '平民' : myRole === 'werewolf' ? '狼人' : '预言家'}
            </p>
          </div>
        </div>
      )}
      
      {seerResult && (
        <div className="mb-4 p-3 rounded-xl bg-purple-600/20 border border-purple-500/30">
          <p className="text-purple-300 text-sm">
            🔮 查验结果: <span className="font-bold">{seerResult.targetName}</span> 是
            <span className={`font-bold ml-1 ${seerResult.isWerewolf ? 'text-red-400' : 'text-green-400'}`}>
              {seerResult.isWerewolf ? '狼人 🐺' : '好人 👨‍🌾'}
            </span>
          </p>
        </div>
      )}
      
      {room.gamePhase === 'game_over' && room.gameResult && (
        <div className="mb-4 p-4 rounded-xl text-center border-2 border-[#e94560] bg-[#e94560]/10">
          <p className="text-2xl mb-2">
            {room.gameResult === 'villagers_win' ? '🎉' : '🐺'}
          </p>
          <h2 className="text-xl font-bold text-white mb-2">
            {room.gameResult === 'villagers_win' ? '好人阵营获胜！' : '狼人阵营获胜！'}
          </h2>
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            {room.players.map(player => (
              <div
                key={player.id}
                className={`px-3 py-1 rounded-full text-xs ${
                  player.role === 'werewolf'
                    ? 'bg-red-600/20 text-red-400'
                    : player.role === 'seer'
                    ? 'bg-purple-600/20 text-purple-400'
                    : 'bg-green-600/20 text-green-400'
                }`}
              >
                {player.name}: {player.role === 'villager' ? '平民' : player.role === 'werewolf' ? '狼人' : '预言家'}
                {!player.isAlive && ' (已淘汰)'}
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="mb-4">
        <h3 className="text-sm text-[#a0aec0] mb-2">
          玩家 ({room.players.length}/{room.maxPlayers})
          {room.gamePhase === 'werewolf_turn' && myRole === 'werewolf' && ' - 选择击杀目标'}
          {room.gamePhase === 'seer_turn' && myRole === 'seer' && ' - 选择查验目标'}
          {room.gamePhase === 'voting' && me?.isAlive && !me?.hasVoted && ' - 选择投票目标'}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {room.players.map(player => (
            <PlayerCard
              key={player.id}
              player={player}
              isSelected={selectedPlayerId === player.id}
              isMyself={player.id === playerId}
              showRole={
                room.gamePhase === 'game_over' ||
                (myRole === 'werewolf' && player.role === 'werewolf')
              }
              onClick={() => {
                if (
                  (room.gamePhase === 'werewolf_turn' && myRole === 'werewolf' && me?.isAlive) ||
                  (room.gamePhase === 'seer_turn' && myRole === 'seer' && me?.isAlive) ||
                  (room.gamePhase === 'voting' && me?.isAlive && !me?.hasVoted)
                ) {
                  handleSelectPlayer(player.id);
                }
              }}
            />
          ))}
        </div>
      </div>
      
      <div className="flex-1 flex flex-col min-h-0 mb-4">
        <h3 className="text-sm text-[#a0aec0] mb-2">聊天</h3>
        <div className="flex-1 overflow-y-auto p-3 rounded-xl bg-[#16213e]/50 border border-[#2d3748] min-h-[200px]">
          {room.chatHistory.length === 0 ? (
            <div className="text-center text-[#a0aec0] text-sm py-8">
              暂无消息
            </div>
          ) : (
            room.chatHistory.map((msg, index) => (
              <ChatMessage
                key={msg.id || index}
                message={msg}
                isMyself={msg.playerId === playerId}
              />
            ))
          )}
          <div ref={chatEndRef} />
        </div>
      </div>
      
      {room.gamePhase !== 'game_over' && (
        <div className="flex gap-2 mb-4">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={canChat ? '输入消息...' : '当前阶段无法发言'}
            disabled={!canChat}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canChat && chatInput.trim()) {
                handleSendMessage();
              }
            }}
            className="flex-1 px-4 py-3 rounded-xl bg-[#16213e] border border-[#2d3748] text-white placeholder-[#a0aec0] focus:outline-none focus:border-[#e94560] disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!canChat || !chatInput.trim()}
            variant="primary"
          >
            发送
          </Button>
        </div>
      )}
      
      <div className="pt-2 border-t border-[#2d3748]">
        {getActionButton()}
      </div>
    </div>
  );
}
