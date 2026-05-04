import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/app/api/auth/route';
import { getNotesByUserId, getNoteById, createNote, updateNote, deleteNote } from '@/lib/mockData';
import { Note } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const user = getSession(request);
    
    if (!user) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const noteId = searchParams.get('id');
    const tagId = searchParams.get('tagId');

    if (noteId) {
      // 获取单个笔记
      const note = getNoteById(noteId);
      
      if (!note || note.userId !== user.id) {
        return NextResponse.json(
          { error: '笔记不存在或无权限访问' },
          { status: 404 }
        );
      }

      return NextResponse.json({ note }, { status: 200 });
    }

    // 获取所有笔记（可按标签过滤）
    let notes = getNotesByUserId(user.id);
    
    if (tagId) {
      notes = notes.filter(note => note.tags.includes(tagId));
    }

    return NextResponse.json({ notes }, { status: 200 });

  } catch (error) {
    console.error('Notes GET API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getSession(request);
    
    if (!user) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    const { title, content, tags } = await request.json();

    if (!title) {
      return NextResponse.json(
        { error: '标题不能为空' },
        { status: 400 }
      );
    }

    const note = createNote(user.id, title, content || '', tags || []);
    return NextResponse.json(
      { message: '创建成功', note },
      { status: 201 }
    );

  } catch (error) {
    console.error('Notes POST API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = getSession(request);
    
    if (!user) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    const { id, title, content, tags } = await request.json();

    if (!id || !title) {
      return NextResponse.json(
        { error: 'ID和标题不能为空' },
        { status: 400 }
      );
    }

    const existingNote = getNoteById(id);
    if (!existingNote || existingNote.userId !== user.id) {
      return NextResponse.json(
        { error: '笔记不存在或无权限编辑' },
        { status: 404 }
      );
    }

    const updatedNote = updateNote(id, title, content || '', tags);
    return NextResponse.json(
      { message: '更新成功', note: updatedNote },
      { status: 200 }
    );

  } catch (error) {
    console.error('Notes PUT API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = getSession(request);
    
    if (!user) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const noteId = searchParams.get('id');

    if (!noteId) {
      return NextResponse.json(
        { error: '缺少笔记ID' },
        { status: 400 }
      );
    }

    const existingNote = getNoteById(noteId);
    if (!existingNote || existingNote.userId !== user.id) {
      return NextResponse.json(
        { error: '笔记不存在或无权限删除' },
        { status: 404 }
      );
    }

    deleteNote(noteId);
    return NextResponse.json(
      { message: '删除成功' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Notes DELETE API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}
