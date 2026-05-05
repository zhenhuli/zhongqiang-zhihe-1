'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Toast from '@/components/ui/Toast';
import { useGameStore } from '@/hooks/useGameStore';

export default function HomePage() {
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');
  const [playerName, setPlayerName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { setPlayer, setRoom, showToast, toast, hideToast } = useGameStore();
  
  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      showToast('请输入您的昵称', 'error');
      return;
    }
    if (!roomName.trim()) {
      showToast('请输入房间名称', 'error');
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: playerName.trim(),
          roomName: roomName.trim(),
          maxPlayers,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setPlayer(data.playerId, playerName.trim());
        setRoom(data.room);
        if (typeof window !== 'undefined') {
          localStorage.setItem('playerId', data.playerId);
          localStorage.setItem('playerName', playerName.trim());
        }
        showToast('房间创建成功！', 'success');
        setTimeout(() => {
          router.push(`/room/${data.room.id}`);
        }, 500);
      } else {
        showToast(data.error || '创建失败', 'error');
      }
    } catch (error) {
      showToast('网络错误，请稍后重试', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      showToast('请输入您的昵称', 'error');
      return;
    }
    if (!roomCode.trim()) {
      showToast('请输入房间号', 'error');
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: playerName.trim(),
          roomCode: roomCode.trim().toUpperCase(),
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setPlayer(data.playerId, playerName.trim());
        setRoom(data.room);
        if (typeof window !== 'undefined') {
          localStorage.setItem('playerId', data.playerId);
          localStorage.setItem('playerName', playerName.trim());
        }
        showToast('加入房间成功！', 'success');
        setTimeout(() => {
          router.push(`/room/${data.room.id}`);
        }, 500);
      } else {
        showToast(data.error || '加入失败', 'error');
      }
    } catch (error) {
      showToast('网络错误，请稍后重试', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col p-6">
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={hideToast} />
      )}
      
      <div className="flex-1 flex flex-col justify-center">
        {mode === 'menu' ? (
          <div className="text-center">
            <div className="text-6xl mb-4">🌙</div>
            <h1 className="text-3xl font-bold text-white mb-2">天黑请闭眼</h1>
            <p className="text-[#a0aec0] mb-12">在线多人桌游</p>
            
            <div className="space-y-4">
              <Button
                fullWidth
                size="lg"
                onClick={() => setMode('create')}
              >
                🏠 创建房间
              </Button>
              <Button
                fullWidth
                size="lg"
                variant="outline"
                onClick={() => setMode('join')}
              >
                🚪 加入房间
              </Button>
            </div>
            
            <div className="mt-12 p-4 rounded-xl bg-[#16213e]/50">
              <h3 className="text-sm font-medium text-[#e94560] mb-2">游戏规则</h3>
              <p className="text-xs text-[#a0aec0] leading-relaxed">
                每个玩家会被分配一个身份：狼人、预言家或平民。
                狼人每晚可以击杀一名玩家，预言家每晚可以查验一名玩家的身份。
                白天大家一起讨论并投票选出怀疑的狼人。
                狼人全灭则好人获胜，狼人数量≥好人则狼人获胜。
              </p>
            </div>
          </div>
        ) : mode === 'create' ? (
          <Card className="p-6">
            <button
              onClick={() => setMode('menu')}
              className="text-[#a0aec0] mb-6 flex items-center gap-1 hover:text-white transition-colors"
            >
              ← 返回
            </button>
            
            <h2 className="text-2xl font-bold text-white mb-6">创建房间</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#a0aec0] mb-2">您的昵称</label>
                <Input
                  value={playerName}
                  onChange={setPlayerName}
                  placeholder="请输入您的昵称"
                  maxLength={10}
                />
              </div>
              
              <div>
                <label className="block text-sm text-[#a0aec0] mb-2">房间名称</label>
                <Input
                  value={roomName}
                  onChange={setRoomName}
                  placeholder="请输入房间名称"
                  maxLength={20}
                />
              </div>
              
              <div>
                <label className="block text-sm text-[#a0aec0] mb-2">
                  最大人数: {maxPlayers}人
                </label>
                <input
                  type="range"
                  min="4"
                  max="12"
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                  className="w-full h-2 bg-[#2d3748] rounded-lg appearance-none cursor-pointer accent-[#e94560]"
                />
                <div className="flex justify-between text-xs text-[#a0aec0] mt-1">
                  <span>4人</span>
                  <span>12人</span>
                </div>
              </div>
              
              <Button
                fullWidth
                size="lg"
                onClick={handleCreateRoom}
                disabled={loading}
                className="mt-6"
              >
                {loading ? '创建中...' : '创建房间'}
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="p-6">
            <button
              onClick={() => setMode('menu')}
              className="text-[#a0aec0] mb-6 flex items-center gap-1 hover:text-white transition-colors"
            >
              ← 返回
            </button>
            
            <h2 className="text-2xl font-bold text-white mb-6">加入房间</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#a0aec0] mb-2">您的昵称</label>
                <Input
                  value={playerName}
                  onChange={setPlayerName}
                  placeholder="请输入您的昵称"
                  maxLength={10}
                />
              </div>
              
              <div>
                <label className="block text-sm text-[#a0aec0] mb-2">房间号</label>
                <Input
                  value={roomCode}
                  onChange={(v) => setRoomCode(v.toUpperCase())}
                  placeholder="请输入4位房间号"
                  maxLength={4}
                />
              </div>
              
              <Button
                fullWidth
                size="lg"
                onClick={handleJoinRoom}
                disabled={loading}
                className="mt-6"
              >
                {loading ? '加入中...' : '加入房间'}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
