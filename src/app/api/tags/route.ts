import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/app/api/auth/route';
import { getTagsByUserId, getTagById, getTagByName, createTag, deleteTag } from '@/lib/mockData';

export async function GET(request: NextRequest) {
  try {
    const user = getSession(request);
    
    if (!user) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    const tags = getTagsByUserId(user.id);
    return NextResponse.json({ tags }, { status: 200 });

  } catch (error) {
    console.error('Tags GET API error:', error);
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

    const { name, color } = await request.json();

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: '标签名称不能为空' },
        { status: 400 }
      );
    }

    const existingTag = getTagByName(user.id, name.trim());
    if (existingTag) {
      return NextResponse.json(
        { message: '标签已存在', tag: existingTag },
        { status: 200 }
      );
    }

    const tag = createTag(user.id, name.trim(), color);
    return NextResponse.json(
      { message: '创建成功', tag },
      { status: 201 }
    );

  } catch (error) {
    console.error('Tags POST API error:', error);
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
    const tagId = searchParams.get('id');

    if (!tagId) {
      return NextResponse.json(
        { error: '缺少标签ID' },
        { status: 400 }
      );
    }

    const existingTag = getTagById(tagId);
    if (!existingTag || existingTag.userId !== user.id) {
      return NextResponse.json(
        { error: '标签不存在或无权限删除' },
        { status: 404 }
      );
    }

    deleteTag(tagId);
    return NextResponse.json(
      { message: '删除成功' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Tags DELETE API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}
