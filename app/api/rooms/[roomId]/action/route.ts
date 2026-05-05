import { NextRequest, NextResponse } from 'next/server';
import { getRoom, setWerewolfTarget, setSeerCheck } from '@/lib/roomManager';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const body = await request.json();
    const { playerId, action, targetId } = body;
    
    if (!playerId || !action) {
      return NextResponse.json(
        { error: '缺少必要参数' },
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
        { error: '玩家不存在' },
        { status: 404 }
      );
    }
    
    if (!player.isAlive) {
      return NextResponse.json(
        { error: '已死亡玩家无法执行行动' },
        { status: 403 }
      );
    }
    
    let updatedRoom;
    
    switch (action) {
      case 'werewolf_kill':
        if (room.gamePhase !== 'werewolf_turn') {
          return NextResponse.json(
            { error: '当前不是狼人行动阶段' },
            { status: 400 }
          );
        }
        if (player.role !== 'werewolf') {
          return NextResponse.json(
            { error: '只有狼人可以执行此行动' },
            { status: 403 }
          );
        }
        if (!targetId) {
          return NextResponse.json(
            { error: '请选择目标玩家' },
            { status: 400 }
          );
        }
        const killTarget = room.players.find(p => p.id === targetId);
        if (!killTarget || !killTarget.isAlive) {
          return NextResponse.json(
            { error: '目标玩家不存在或已死亡' },
            { status: 404 }
          );
        }
        updatedRoom = setWerewolfTarget(roomId, targetId);
        break;
        
      case 'seer_check':
        if (room.gamePhase !== 'seer_turn') {
          return NextResponse.json(
            { error: '当前不是预言家行动阶段' },
            { status: 400 }
          );
        }
        if (player.role !== 'seer') {
          return NextResponse.json(
            { error: '只有预言家可以执行此行动' },
            { status: 403 }
          );
        }
        if (!targetId) {
          return NextResponse.json(
            { error: '请选择要查验的玩家' },
            { status: 400 }
          );
        }
        const checkTarget = room.players.find(p => p.id === targetId);
        if (!checkTarget) {
          return NextResponse.json(
            { error: '目标玩家不存在' },
            { status: 404 }
          );
        }
        const isWerewolf = checkTarget.role === 'werewolf';
        updatedRoom = setSeerCheck(roomId, targetId, isWerewolf);
        return NextResponse.json({
          success: true,
          isWerewolf,
          targetName: checkTarget.name,
          room: updatedRoom,
        });
        
      default:
        return NextResponse.json(
          { error: '未知的行动类型' },
          { status: 400 }
        );
    }
    
    return NextResponse.json({
      success: true,
      room: updatedRoom,
    });
  } catch (error) {
    console.error('Game action error:', error);
    return NextResponse.json(
      { error: '执行行动失败' },
      { status: 500 }
    );
  }
}
