"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Whiteboard, User } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const [whiteboards, setWhiteboards] = useState<Whiteboard[]>([]);
  const [newBoardName, setNewBoardName] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("whiteboard_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    fetchWhiteboards();
  }, []);

  const fetchWhiteboards = async () => {
    try {
      const response = await fetch("/api/whiteboards");
      const data = await response.json();
      if (data.success) {
        setWhiteboards(data.data);
      }
    } catch (error) {
      console.error("获取白板列表失败:", error);
    }
  };

  const handleLogin = async () => {
    if (!username.trim()) {
      setErrorMessage("请输入账号");
      return;
    }
    if (!password) {
      setErrorMessage("请输入密码");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await response.json();
      
      if (data.success) {
        setUser(data.data);
        localStorage.setItem("whiteboard_user", JSON.stringify(data.data));
        setUsername("");
        setPassword("");
        setErrorMessage("");
      } else {
        setErrorMessage(data.error || "登录失败");
      }
    } catch (error) {
      console.error("登录失败:", error);
      setErrorMessage("登录失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username.trim()) {
      setErrorMessage("请输入账号");
      return;
    }
    if (!password) {
      setErrorMessage("请输入密码");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("密码长度不能少于6位");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          name: displayName.trim() || undefined,
        }),
      });
      const data = await response.json();
      
      if (data.success) {
        setUser(data.data);
        localStorage.setItem("whiteboard_user", JSON.stringify(data.data));
        setUsername("");
        setPassword("");
        setDisplayName("");
        setErrorMessage("");
      } else {
        setErrorMessage(data.error || "注册失败");
      }
    } catch (error) {
      console.error("注册失败:", error);
      setErrorMessage("注册失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBoard = async () => {
    if (!newBoardName.trim()) {
      alert("请输入白板名称");
      return;
    }

    if (!user) {
      alert("请先登录");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/whiteboards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newBoardName.trim() }),
      });
      const data = await response.json();
      if (data.success) {
        setNewBoardName("");
        fetchWhiteboards();
        router.push(`/board/${data.data.id}?userId=${user.id}`);
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("创建白板失败:", error);
      alert("创建白板失败");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinBoard = async (boardId: string) => {
    if (!user) {
      alert("请先登录");
      return;
    }

    try {
      const response = await fetch(`/api/whiteboards/${boardId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await response.json();
      if (data.success) {
        router.push(`/board/${boardId}?userId=${user.id}`);
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("加入白板失败:", error);
      alert("加入白板失败");
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("whiteboard_user");
    setIsLoginMode(true);
    setUsername("");
    setPassword("");
    setDisplayName("");
    setErrorMessage("");
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("zh-CN");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            ✏️ 在线白板协作系统
          </h1>
          <p className="text-gray-600 text-lg">
            支持图形绘制、文字备注、历史回放的实时协作白板
          </p>
        </div>

        {!user ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 max-w-md mx-auto">
            <div className="flex mb-6 border-b border-gray-200">
              <button
                onClick={() => {
                  setIsLoginMode(true);
                  setErrorMessage("");
                }}
                className={`flex-1 py-3 text-center font-medium transition-colors ${
                  isLoginMode
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                登录
              </button>
              <button
                onClick={() => {
                  setIsLoginMode(false);
                  setErrorMessage("");
                }}
                className={`flex-1 py-3 text-center font-medium transition-colors ${
                  !isLoginMode
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                注册
              </button>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {errorMessage}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  账号
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入账号"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === "Enter" && (isLoginMode ? handleLogin() : handleRegister())}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  密码
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === "Enter" && (isLoginMode ? handleLogin() : handleRegister())}
                />
              </div>

              {!isLoginMode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    昵称（可选）
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="请输入昵称"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyDown={(e) => e.key === "Enter" && handleRegister()}
                  />
                </div>
              )}

              <button
                onClick={isLoginMode ? handleLogin : handleRegister}
                disabled={loading}
                className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-400 font-medium"
              >
                {loading ? "处理中..." : isLoginMode ? "登录" : "注册"}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                  style={{ backgroundColor: user.color }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">
                    欢迎回来，{user.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    账号: {user.username} | 用户ID: {user.id}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                退出登录
              </button>
            </div>
          </div>
        )}

        {user && (
          <>
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                ➕ 创建新白板
              </h2>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="请输入白板名称"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === "Enter" && handleCreateBoard()}
                />
                <button
                  onClick={handleCreateBoard}
                  disabled={loading}
                  className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:bg-gray-400 font-medium"
                >
                  {loading ? "创建中..." : "创建白板"}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                📋 现有白板
              </h2>
              {whiteboards.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-lg">暂无白板，创建一个开始协作吧！</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {whiteboards.map((board) => (
                    <div
                      key={board.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-colors"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {board.name}
                        </h3>
                        <div className="flex gap-6 text-sm text-gray-500 mt-1">
                          <span>创建时间: {formatTime(board.createdAt)}</span>
                          <span>绘制次数: {board.commands.length}</span>
                          <span>在线用户: {board.users.length}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleJoinBoard(board.id)}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
                      >
                        加入白板
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>功能特性: 画笔、矩形、圆形、直线、文字批注、撤销重做、清空画布、历史回放</p>
          <p className="mt-2">快捷键: Ctrl+Z 撤销 | Ctrl+Shift+Z 重做</p>
        </div>
      </div>
    </div>
  );
}
