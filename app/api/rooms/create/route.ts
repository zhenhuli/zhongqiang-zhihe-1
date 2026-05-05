import { NextRequest, NextResponse } from 'next/server';
import { createRoom } from '@/lib/roomManager';
import { CreateRoomRequest } from '@/types/game';

export async function POST(request: NextRequest) {
  try {
    const body: CreateRoomRequest = await request.json();
    
    if (!body.playerName || body.playerName.trim().length === 0) {
      return NextResponse.json(
        { error: '请输入您的昵称' },
        { status: 400 }
      );
    }
    
    if (!body.roomName || body.roomName.trim().length === 0) {
      return NextResponse.json(
        { error: '请输入房间名称' },
        { status: 400 }
      );
    }
    
    const maxPlayers = body.maxPlayers || 8;
    if (maxPlayers < 4 || maxPlayers > 12) {
      return NextResponse.json(
        { error: '房间人数应在 4-12 人之间' },
        { status: 400 }
      );
    }
    
    const { room, playerId } = createRoom(
      body.playerName.trim(),
      body.roomName.trim(),
      maxPlayers
    );
    
    return NextResponse.json({
      success: true,
      room,
      playerId,
    });
  } catch (error) {
    console.error('Create room error:', error);
    return NextResponse.json(
      { error: '创建房间失败' },
      { status: 500 }
    );
  }
}
