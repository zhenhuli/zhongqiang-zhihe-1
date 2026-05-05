import { NextRequest, NextResponse } from 'next/server';
import { getRoom, leaveRoom } from '@/lib/roomManager';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const room = getRoom(roomId);
    
    if (!room) {
      return NextResponse.json(
        { error: '房间不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      room,
    });
  } catch (error) {
    console.error('Get room error:', error);
    return NextResponse.json(
      { error: '获取房间信息失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const { searchParams } = new URL(request.url);
    const playerId = searchParams.get('playerId');
    
    if (!playerId) {
      return NextResponse.json(
        { error: '缺少玩家ID' },
        { status: 400 }
      );
    }
    
    const updatedRoom = leaveRoom(roomId, playerId);
    
    return NextResponse.json({
      success: true,
      room: updatedRoom || null,
    });
  } catch (error) {
    console.error('Leave room error:', error);
    return NextResponse.json(
      { error: '离开房间失败' },
      { status: 500 }
    );
  }
}
