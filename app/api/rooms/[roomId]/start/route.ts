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
        { error: '只有房主可以开始游戏' },
        { status: 403 }
      );
    }
    
    if (room.players.length < 4) {
      return NextResponse.json(
        { error: '至少需要 4 名玩家才能开始游戏' },
        { status: 400 }
      );
    }
    
    if (room.status !== 'waiting') {
      return NextResponse.json(
        { error: '游戏已开始' },
        { status: 400 }
      );
    }
    
    let updatedRoom = {
      ...room,
      status: 'playing' as const,
      currentDay: 1,
    };
    
    updatedRoom.chatHistory.push(generateSystemMessage('游戏开始！天黑请闭眼...'));
    updatedRoom = advancePhase(updatedRoom);
    
    updateRoom(roomId, updatedRoom);
    
    return NextResponse.json({
      success: true,
      room: updatedRoom,
    });
  } catch (error) {
    console.error('Start game error:', error);
    return NextResponse.json(
      { error: '开始游戏失败' },
      { status: 500 }
    );
  }
}
