import { NextRequest, NextResponse } from 'next/server';
import { joinRoom } from '@/lib/roomManager';
import { JoinRoomRequest } from '@/types/game';

export async function POST(request: NextRequest) {
  try {
    const body: JoinRoomRequest = await request.json();
    
    if (!body.playerName || body.playerName.trim().length === 0) {
      return NextResponse.json(
        { error: '请输入您的昵称' },
        { status: 400 }
      );
    }
    
    if (!body.roomCode || body.roomCode.trim().length === 0) {
      return NextResponse.json(
        { error: '请输入房间号' },
        { status: 400 }
      );
    }
    
    const result = joinRoom(
      body.playerName.trim(),
      body.roomCode.trim()
    );
    
    if (!result) {
      return NextResponse.json(
        { error: '房间不存在、已满员或游戏已开始' },
        { status: 404 }
      );
    }
    
    const { room, playerId } = result;
    
    return NextResponse.json({
      success: true,
      room,
      playerId,
    });
  } catch (error) {
    console.error('Join room error:', error);
    return NextResponse.json(
      { error: '加入房间失败' },
      { status: 500 }
    );
  }
}
