import { NextRequest, NextResponse } from 'next/server';
import { getRoom, addChatMessage } from '@/lib/roomManager';
import { ChatMessage } from '@/types/game';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const body = await request.json();
    const { playerId, playerName, content } = body;
    
    if (!playerId || !playerName || !content || content.trim().length === 0) {
      return NextResponse.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      );
    }
    
    const room = getRoom(roomId);
    
    if (!room) {
      return NextResponse.json(
        { error: '房间不存在' },
        { status: 404 }
      );
    }
    
    const player = room.players.find(p => p.id === playerId);
    if (!player) {
      return NextResponse.json(
        { error: '玩家不在房间中' },
        { status: 403 }
      );
    }
    
    if (room.gamePhase === 'werewolf_turn' && player.role !== 'werewolf') {
      return NextResponse.json(
        { error: '当前阶段只有狼人可以发言' },
        { status: 403 }
      );
    }
    
    if (room.gamePhase === 'seer_turn' && player.role !== 'seer') {
      return NextResponse.json(
        { error: '当前阶段只有预言家可以发言' },
        { status: 403 }
      );
    }
    
    if (!player.isAlive && (room.gamePhase === 'discussion' || room.gamePhase === 'voting')) {
      return NextResponse.json(
        { error: '你已被淘汰，无法在白天发言' },
        { status: 403 }
      );
    }
    
    const message: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      playerId,
      playerName,
      content: content.trim(),
      timestamp: Date.now(),
      isSystem: false,
    };
    
    const updatedRoom = addChatMessage(roomId, message);
    
    return NextResponse.json({
      success: true,
      message,
      room: updatedRoom,
    });
  } catch (error) {
    console.error('Send chat error:', error);
    return NextResponse.json(
      { error: '发送消息失败' },
      { status: 500 }
    );
  }
}
