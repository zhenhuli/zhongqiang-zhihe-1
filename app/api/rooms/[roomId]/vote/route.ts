import { NextRequest, NextResponse } from 'next/server';
import { getRoom, addVote } from '@/lib/roomManager';
import { Vote } from '@/types/game';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const body = await request.json();
    const { voterId, targetId } = body;
    
    if (!voterId || !targetId) {
      return NextResponse.json(
        { error: '缺少投票参数' },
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
    
    const voter = room.players.find(p => p.id === voterId);
    if (!voter) {
      return NextResponse.json(
        { error: '投票者不存在' },
        { status: 404 }
      );
    }
    
    if (!voter.isAlive) {
      return NextResponse.json(
        { error: '已死亡玩家无法投票' },
        { status: 403 }
      );
    }
    
    if (room.gamePhase !== 'voting') {
      return NextResponse.json(
        { error: '当前不是投票阶段' },
        { status: 400 }
      );
    }
    
    const target = room.players.find(p => p.id === targetId);
    if (!target || !target.isAlive) {
      return NextResponse.json(
        { error: '目标玩家不存在或已死亡' },
        { status: 404 }
      );
    }
    
    const vote: Vote = {
      voterId,
      targetId,
    };
    
    const updatedRoom = addVote(roomId, vote);
    
    return NextResponse.json({
      success: true,
      vote,
      room: updatedRoom,
    });
  } catch (error) {
    console.error('Vote error:', error);
    return NextResponse.json(
      { error: '投票失败' },
      { status: 500 }
    );
  }
}
