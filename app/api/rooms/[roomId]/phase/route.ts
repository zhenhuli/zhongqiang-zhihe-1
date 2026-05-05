import { NextRequest, NextResponse } from 'next/server';
import { getRoom, updateRoom } from '@/lib/roomManager';
import { advancePhase, generateSystemMessage } from '@/lib/gameLogic';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const body = await request.json();
    const playerId = body.playerId;
    
    const room = getRoom(roomId);
    
    if (!room) {
      return NextResponse.json(
        { error: '房间不存在' },
        { status: 404 }
      );
    }
    
    if (room.hostId !== playerId) {
      return NextResponse.json(
        { error: '只有房主可以推进阶段' },
        { status: 403 }
      );
    }
    
    if (room.status !== 'playing') {
      return NextResponse.json(
        { error: '游戏未开始' },
        { status: 400 }
      );
    }
    
    const phaseMessages: Record<string, string> = {
      night: '夜幕降临，狼人开始行动...',
      werewolf_turn: '狼人请闭眼，预言家请睁眼...',
      seer_turn: '预言家请闭眼，天亮了...',
      day: '今天是第 ' + room.currentDay + ' 天，大家开始讨论...',
      discussion: '讨论时间结束，开始投票...',
      voting: '投票结束...',
      execution: '处决阶段结束...',
    };
    
    const nextPhase = getNextPhase(room.gamePhase);
    const message = phaseMessages[nextPhase] || '阶段推进';
    
    let updatedRoom = {
      ...room,
      chatHistory: [...room.chatHistory, generateSystemMessage(message)],
    };
    
    updatedRoom = advancePhase(updatedRoom);
    
    if (updatedRoom.gamePhase === 'game_over') {
      const resultMessage = updatedRoom.gameResult === 'villagers_win' 
        ? '🎉 好人阵营获胜！所有狼人已被淘汰！' 
        : '🐺 狼人阵营获胜！';
      updatedRoom.chatHistory.push(generateSystemMessage(resultMessage));
    }
    
    updateRoom(roomId, updatedRoom);
    
    return NextResponse.json({
      success: true,
      room: updatedRoom,
    });
  } catch (error) {
    console.error('Advance phase error:', error);
    return NextResponse.json(
      { error: '推进阶段失败' },
      { status: 500 }
    );
  }
}

function getNextPhase(current: string): string {
  const phases = [
    'waiting', 'night', 'werewolf_turn', 'seer_turn', 
    'day', 'discussion', 'voting', 'execution', 'game_over'
  ];
  const index = phases.indexOf(current);
  return phases[index + 1] || current;
}
