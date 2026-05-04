import { NextRequest, NextResponse } from 'next/server';
import { findUserByPhone, createUser, mockUsers } from '@/lib/mockData';
import { User } from '@/lib/types';

const globalStore = global as typeof global & {
  sessions: Map<string, User>;
};

// 简单的Session存储（实际项目中应该使用redis或数据库）
const sessions: Map<string, User> = globalStore.sessions || new Map();

if (typeof window === 'undefined') {
  if (!globalStore.sessions) globalStore.sessions = sessions;
}

export const getSession = (request: NextRequest): User | null => {
  const sessionId = request.cookies.get('sessionId')?.value;
  if (!sessionId) return null;
  return sessions.get(sessionId) || null;
};

export const setSession = (user: User): { sessionId: string; expires: Date } => {
  const sessionId = Math.random().toString(36).substring(2, 15);
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7天过期
  sessions.set(sessionId, user);
  return { sessionId, expires };
};

export const removeSession = (sessionId: string): void => {
  sessions.delete(sessionId);
};

export async function POST(request: NextRequest) {
  try {
    const { action, phone, password } = await request.json();

    if (!phone || !password) {
      return NextResponse.json(
        { error: '手机号和密码不能为空' },
        { status: 400 }
      );
    }

    // 简单的手机号验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return NextResponse.json(
        { error: '请输入正确的手机号' },
        { status: 400 }
      );
    }

    if (action === 'register') {
      // 注册
      if (findUserByPhone(phone)) {
        return NextResponse.json(
          { error: '该手机号已被注册' },
          { status: 400 }
        );
      }

      const user = createUser(phone, password);
      const { sessionId, expires } = setSession(user);

      const response = NextResponse.json(
        { message: '注册成功', user: { id: user.id, phone: user.phone } },
        { status: 201 }
      );
      
      response.cookies.set('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires,
        path: '/',
      });

      return response;

    } else if (action === 'login') {
      // 登录
      const user = findUserByPhone(phone);
      
      if (!user || user.password !== password) {
        return NextResponse.json(
          { error: '手机号或密码错误' },
          { status: 401 }
        );
      }

      const { sessionId, expires } = setSession(user);

      const response = NextResponse.json(
        { message: '登录成功', user: { id: user.id, phone: user.phone } },
        { status: 200 }
      );
      
      response.cookies.set('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires,
        path: '/',
      });

      return response;
    }

    return NextResponse.json(
      { error: '无效的操作' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Auth API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = getSession(request);
    
    if (!user) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { user: { id: user.id, phone: user.phone } },
      { status: 200 }
    );
  } catch (error) {
    console.error('Auth GET API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sessionId = request.cookies.get('sessionId')?.value;
    
    if (sessionId) {
      removeSession(sessionId);
    }

    const response = NextResponse.json(
      { message: '退出登录成功' },
      { status: 200 }
    );

    response.cookies.delete('sessionId');

    return response;
  } catch (error) {
    console.error('Auth DELETE API error:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}
