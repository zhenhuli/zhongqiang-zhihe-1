'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { LoadingSpinner, Toast } from '@/components/Common';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; password?: string; confirmPassword?: string }>({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' as const });

  const router = useRouter();
  const { login, register, loading: authLoading } = useAuth();

  const validateForm = () => {
    const newErrors: typeof errors = {};
    let isValid = true;

    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phone) {
      newErrors.phone = '请输入手机号';
      isValid = false;
    } else if (!phoneRegex.test(phone)) {
      newErrors.phone = '请输入正确的手机号';
      isValid = false;
    }

    if (!password) {
      newErrors.password = '请输入密码';
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = '密码至少6位';
      isValid = false;
    }

    if (!isLogin) {
      if (!confirmPassword) {
        newErrors.confirmPassword = '请确认密码';
        isValid = false;
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = '两次密码不一致';
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      const result = isLogin 
        ? await login(phone, password)
        : await register(phone, password);

      if (result.success) {
        setToast({
          visible: true,
          message: result.message,
          type: 'success',
        });
        setTimeout(() => {
          router.push('/notes');
        }, 500);
      } else {
        setToast({
          visible: true,
          message: result.message,
          type: 'error',
        });
      }
    } catch (error) {
      setToast({
        visible: true,
        message: '操作失败，请稍后重试',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-white">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50 safe-top safe-bottom">
      <div className="min-h-screen flex flex-col justify-center px-6 py-12">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <div className="text-center mb-10 animate-fade-in">
            <div className="mx-auto w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-200 mb-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              个人笔记
            </h1>
            <p className="text-gray-500">
              {isLogin ? '登录您的账号' : '创建新账号'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <Input
              label="手机号"
              type="tel"
              placeholder="请输入手机号"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={errors.phone}
              maxLength={11}
            />

            <Input
              label="密码"
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              helperText={isLogin ? '' : '至少6位字符'}
            />

            {!isLogin && (
              <Input
                label="确认密码"
                type="password"
                placeholder="请再次输入密码"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
              />
            )}

            <div className="pt-4">
              <Button
                type="submit"
                size="lg"
                fullWidth
                loading={loading}
              >
                {isLogin ? '登录' : '注册'}
              </Button>
            </div>
          </form>

          <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <p className="text-gray-500">
              {isLogin ? '还没有账号？' : '已有账号？'}
              <button
                onClick={switchMode}
                className="ml-1 text-primary-500 hover:text-primary-600 font-medium"
              >
                {isLogin ? '立即注册' : '立即登录'}
              </button>
            </p>
          </div>

          <div className="mt-8 p-4 bg-gray-50 rounded-xl animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <p className="text-xs text-gray-500 text-center">
              测试账号：13800138000<br />
              密码：123456
            </p>
          </div>
        </div>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.visible}
        onClose={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
