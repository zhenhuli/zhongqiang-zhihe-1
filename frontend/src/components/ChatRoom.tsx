'use client';

import { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from 'react';
import { useChat } from '@/contexts/ChatContext';
import { Message, User } from '@/types';

const EMOJIS = [
  '😀', '😂', '🥰', '😎', '🤔', '😢', '😡', '👍',
  '👎', '❤️', '🔥', '🎉', '👏', '🙏', '💪', '✨',
  '🤝', '😊', '🤣', '😍', '🥳', '😇', '🤩', '😋',
  '😴', '🤫', '😱', '🤯', '👋', '✋', '🙌', '💯',
];

export default function ChatRoom() {
  const {
    user,
    room,
    users,
    messages,
    leaveRoom,
    sendMessage,
    sendAnnouncement,
    muteUser,
    unmuteUser,
    kickUser,
    markRead,
    nickname,
  } = useChat();

  const [inputValue, setInputValue] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [announcementText, setAnnouncementText] = useState('');
  const [userMenu, setUserMenu] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isCurrentUserAdmin = room?.adminIds.includes(user?.id || '');

  const handleShareRoom = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      alert('复制失败，请手动复制房间ID: ' + room.id);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!user) return;
    const unreadMessages = messages.filter(
      (msg) => msg.type !== 'system' && msg.type !== 'announcement' && !msg.readBy.includes(user.id)
    );
    if (unreadMessages.length > 0) {
      markRead(unreadMessages.map((m) => m.id));
    }
  }, [messages, user, markRead]);

  const handleSend = async () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    if (user?.isMuted) {
      alert('你已被禁言，无法发送消息');
      return;
    }

    setLoading(true);
    const success = await sendMessage(trimmed, 'text');
    setLoading(false);

    if (success) {
      setInputValue('');
      inputRef.current?.focus();
    }
  };

  const handleEmojiClick = (emoji: string) => {
    if (user?.isMuted) {
      alert('你已被禁言，无法发送消息');
      return;
    }
    sendMessage(emoji, 'emoji');
    setShowEmojiPicker(false);
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSendAnnouncement = async () => {
    const trimmed = announcementText.trim();
    if (!trimmed) return;

    setLoading(true);
    const success = await sendAnnouncement(trimmed);
    setLoading(false);

    if (success) {
      setShowAnnouncementModal(false);
      setAnnouncementText('');
    }
  };

  const handleMuteUser = async (targetUserId: string) => {
    const targetUser = users.find(u => u.id === targetUserId);
    if (!targetUser) return;

    if (targetUser.isMuted) {
      const success = await unmuteUser(targetUserId);
      if (success) {
        setUserMenu(null);
      }
    } else {
      if (confirm(`确定要禁言 ${targetUser.nickname} 吗？`)) {
        const success = await muteUser(targetUserId);
        if (success) {
          setUserMenu(null);
        }
      }
    }
  };

  const handleKickUser = async (targetUserId: string) => {
    const targetUser = users.find(u => u.id === targetUserId);
    if (!targetUser) return;

    if (confirm(`确定要踢出 ${targetUser.nickname} 吗？`)) {
      const success = await kickUser(targetUserId);
      if (success) {
        setUserMenu(null);
      }
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday = date.toDateString() === today.toDateString();
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) return '今天';
    if (isYesterday) return '昨天';
    
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  };

  const getReadStatus = (msg: Message) => {
    if (!user || msg.userId === user.id) {
      const readCount = msg.readBy.length;
      const totalUsers = users.length;
      
      if (readCount === 0) return null;
      if (readCount >= totalUsers) return { text: '已读', all: true };
      return { text: `${readCount}/${totalUsers}人已读`, all: false };
    }
    return null;
  };

  const shouldShowDateSeparator = (index: number) => {
    if (index === 0) return true;
    const currentMsg = messages[index];
    const prevMsg = messages[index - 1];
    return formatDate(currentMsg.timestamp) !== formatDate(prevMsg.timestamp);
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center">
          <button
            onClick={leaveRoom}
            className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <div className="flex items-center">
              <h1 className="text-lg font-semibold text-gray-800">{room?.name}</h1>
              <span className={`ml-2 px-2 py-0.5 rounded text-xs ${
                room?.type === 'private'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-blue-50 text-blue-700'
              }`}>
                {room?.type === 'private' ? '私聊' : '群聊'}
              </span>
            </div>
            <p className="text-sm text-gray-500">{users.length} 人在线</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleShareRoom}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center ${
              copiedId
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {copiedId ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              )}
            </svg>
            {copiedId ? '已复制' : '分享房间'}
          </button>
          {isCurrentUserAdmin && (
            <button
              onClick={() => setShowAnnouncementModal(true)}
              className="px-3 py-1.5 bg-amber-500 text-white text-sm rounded-lg hover:bg-amber-600 transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
              公告
            </button>
          )}
          <div className="flex items-center bg-gray-100 px-3 py-1.5 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            <span className="text-sm text-gray-600">{nickname}</span>
          </div>
        </div>
      </header>

      {room?.announcement && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
          <div className="flex items-center">
            <svg className="w-4 h-4 text-amber-600 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
            <span className="text-sm text-amber-800 truncate">公告：{room.announcement}</span>
          </div>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => {
              const isOwn = msg.userId === user?.id;
              const isSystem = msg.type === 'system';
              const isAnnouncement = msg.type === 'announcement';
              const readStatus = getReadStatus(msg);

              if (isSystem || isAnnouncement) {
                return (
                  <div key={msg.id}>
                    {shouldShowDateSeparator(index) && (
                      <div className="flex justify-center mb-4">
                        <span className="text-xs text-gray-400 bg-gray-200 px-3 py-1 rounded-full">
                          {formatDate(msg.timestamp)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-center">
                      <div className={`px-4 py-1.5 rounded-full text-sm ${
                        isAnnouncement
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {isAnnouncement && (
                          <span className="mr-1">📢</span>
                        )}
                        {msg.content}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id}>
                  {shouldShowDateSeparator(index) && (
                    <div className="flex justify-center mb-4">
                      <span className="text-xs text-gray-400 bg-gray-200 px-3 py-1 rounded-full">
                        {formatDate(msg.timestamp)}
                      </span>
                    </div>
                  )}
                  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-medium text-sm flex-shrink-0 ${
                        isOwn ? 'ml-2' : 'mr-2'
                      } ${
                        room?.adminIds.includes(msg.userId)
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                          : 'bg-gradient-to-r from-blue-400 to-indigo-500'
                      }`}>
                        {msg.nickname.charAt(0)}
                      </div>
                      <div>
                        {!isOwn && (
                          <div className="flex items-center mb-1">
                            <span className="text-sm text-gray-600">{msg.nickname}</span>
                            {room?.adminIds.includes(msg.userId) && (
                              <span className="ml-1 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                                管理员
                              </span>
                            )}
                          </div>
                        )}
                        <div className={`rounded-2xl px-4 py-2 ${
                          isOwn
                            ? 'bg-blue-500 text-white rounded-tr-md'
                            : 'bg-white text-gray-800 rounded-tl-md shadow-sm'
                        }`}>
                          <p className="break-words">
                            {msg.type === 'emoji' ? (
                              <span className="text-2xl">{msg.content}</span>
                            ) : (
                              msg.content
                            )}
                          </p>
                        </div>
                        <div className={`flex items-center mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                          <span className="text-xs text-gray-400">
                            {formatTime(msg.timestamp)}
                          </span>
                          {isOwn && readStatus && (
                            <span className={`text-xs ml-2 ${
                              readStatus.all ? 'text-green-500' : 'text-gray-400'
                            }`}>
                              {readStatus.text}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <div className="bg-white border-t border-gray-200 p-4">
            <div className="flex items-end gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>

                {showEmojiPicker && (
                  <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-xl border border-gray-200 p-3 w-72">
                    <div className="grid grid-cols-8 gap-1">
                      {EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => handleEmojiClick(emoji)}
                          className="text-xl hover:bg-gray-100 rounded-lg p-1.5 transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={user?.isMuted ? '你已被禁言，无法发送消息' : '输入消息...'}
                  disabled={user?.isMuted}
                  className="w-full px-4 py-3 bg-gray-100 border-0 rounded-full focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none disabled:opacity-50"
                />
              </div>

              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || loading || user?.isMuted}
                className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="w-64 bg-white border-l border-gray-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800 flex items-center">
              <svg className="w-5 h-5 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              在线成员 ({users.length})
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {users.map((u) => (
              <div
                key={u.id}
                className="relative group"
              >
                <div className={`flex items-center p-2 rounded-lg hover:bg-gray-50 cursor-pointer ${
                  u.id === user?.id ? 'bg-blue-50' : ''
                }`}>
                  <div className="relative">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-medium text-sm ${
                      room?.adminIds.includes(u.id)
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                        : 'bg-gradient-to-r from-blue-400 to-indigo-500'
                    }`}>
                      {u.nickname.charAt(0)}
                    </div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-center">
                      <p className={`text-sm font-medium truncate ${
                        u.id === user?.id ? 'text-blue-600' : 'text-gray-800'
                      }`}>
                        {u.nickname}
                        {u.id === user?.id && ' (我)'}
                      </p>
                    </div>
                    <div className="flex items-center text-xs">
                      {room?.adminIds.includes(u.id) && (
                        <span className="bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded mr-1">
                          管理员
                        </span>
                      )}
                      {u.isMuted && (
                        <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                          已禁言
                        </span>
                      )}
                    </div>
                  </div>
                  {isCurrentUserAdmin && u.id !== user?.id && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setUserMenu(userMenu === u.id ? null : u.id);
                      }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </button>
                  )}
                </div>

                {userMenu === u.id && (
                  <div className="absolute right-2 top-full mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10 min-w-32">
                    <button
                      onClick={() => handleMuteUser(u.id)}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {u.isMuted ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 0112.728 0" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 0112.728 0M12 9v.01m0 6.007v.01M9.172 12l-2.586 2.586a1 1 0 01-.707.293h-3.79a1 1 0 01-1-1V9.414a1 1 0 01.293-.707L9.172 12zM14.828 12l2.586-2.586A1 1 0 0118.121 9h3.79a1 1 0 011 1v3.586a1 1 0 01-.293.707L14.828 12z" />
                        )}
                      </svg>
                      {u.isMuted ? '解除禁言' : '禁言'}
                    </button>
                    <button
                      onClick={() => handleKickUser(u.id)}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      踢出房间
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {showAnnouncementModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">发送公告</h2>
                <button
                  onClick={() => setShowAnnouncementModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    公告内容
                  </label>
                  <textarea
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    placeholder="请输入公告内容..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
                    autoFocus
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAnnouncementModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleSendAnnouncement}
                    disabled={!announcementText.trim() || loading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-colors font-medium disabled:opacity-50"
                  >
                    {loading ? '发送中...' : '发送公告'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
