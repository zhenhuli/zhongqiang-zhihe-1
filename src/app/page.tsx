"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaId, setCaptchaId] = useState("");
  const [captchaImage, setCaptchaImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // 生成验证码
  const generateCaptcha = useCallback(async () => {
    // 验证手机号格式
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      setError("请先输入正确的手机号");
      return;
    }

    setCaptchaLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/captcha?phone=${encodeURIComponent(phone)}`);
      const data = await response.json();

      if (data.success) {
        setCaptchaId(data.captchaId);
        setCaptchaImage(data.captchaImage);
      } else {
        setError(data.message || "获取验证码失败");
      }
    } catch (err) {
      setError("网络错误，请稍后重试");
      console.error("获取验证码错误:", err);
    } finally {
      setCaptchaLoading(false);
    }
  }, [phone]);

  const handleLogin = async () => {
    // 验证手机号格式
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      setError("请输入正确的手机号");
      return;
    }

    // 验证验证码
    if (!captchaCode || captchaCode.trim() === "") {
      setError("请输入验证码");
      return;
    }

    if (!captchaId) {
      setError("请先获取验证码");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          phone, 
          captchaId, 
          captchaCode: captchaCode.trim() 
        }),
      });

      const data = await response.json();

      if (data.success) {
        // 登录成功，保存手机号到localStorage
        localStorage.setItem("userPhone", phone);
        // 跳转到抽奖页面
        router.push("/draw");
      } else {
        setError(data.message || "登录失败");
        // 登录失败，刷新验证码
        if (data.message === "验证码无效或已过期") {
          setCaptchaCode("");
          setCaptchaId("");
          setCaptchaImage("");
        }
      }
    } catch (err) {
      setError("网络错误，请稍后重试");
      console.error("登录错误:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🎰</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">在线抽奖</h1>
          <p className="text-gray-500 mt-2">输入手机号开始抽奖</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              手机号
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="请输入手机号"
              maxLength={11}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              验证码
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={captchaCode}
                onChange={(e) => setCaptchaCode(e.target.value.toUpperCase())}
                placeholder="请输入验证码"
                maxLength={4}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              />
              <button
                onClick={generateCaptcha}
                disabled={captchaLoading}
                className="px-4 py-3 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center justify-center min-w-[120px]"
              >
                {captchaLoading ? (
                  <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                ) : captchaImage ? (
                  <img 
                    src={captchaImage} 
                    alt="验证码" 
                    className="h-8 w-auto"
                    onClick={generateCaptcha}
                    style={{ cursor: "pointer" }}
                  />
                ) : (
                  <span className="text-sm text-gray-600">获取验证码</span>
                )}
              </button>
            </div>
            {captchaImage && (
              <p className="text-xs text-gray-500 mt-1">点击图片可刷新验证码</p>
            )}
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center">{error}</div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "登录"
            )}
          </button>
        </div>

        <div className="mt-6 text-center text-xs text-gray-400">
          <p>登录即表示同意用户协议和隐私政策</p>
        </div>
      </div>
    </div>
  );
}
