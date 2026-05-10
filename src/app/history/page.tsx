"use client";

import { useEffect, useState } from "react";
import { History, Music, Clock, Trash2 } from "lucide-react";
import { PlayHistory, Song } from "@/types";
import { usePlayer } from "@/context/PlayerContext";
import { getSongs } from "@/lib/dataStore";

export default function HistoryPage() {
  const { playSong } = usePlayer();
  const [history, setHistory] = useState<PlayHistory[]>([]);
  const [allSongs, setAllSongs] = useState<Song[]>([]);

  useEffect(() => {
    setAllSongs(getSongs());
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await fetch("/api/history");
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Failed to load history:", error);
    }
  };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) {
      return "刚刚";
    }
    if (diff < 3600000) {
      return `${Math.floor(diff / 60000)} 分钟前`;
    }
    if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)} 小时前`;
    }
    if (diff < 604800000) {
      return `${Math.floor(diff / 86400000)} 天前`;
    }

    return date.toLocaleDateString("zh-CN");
  };

  const getSongById = (id: string): Song | undefined => {
    return allSongs.find((s) => s.id === id);
  };

  const uniqueHistory = history.reduce((acc, item) => {
    const existing = acc.find((h) => h.songId === item.songId);
    if (!existing) {
      acc.push(item);
    }
    return acc;
  }, [] as PlayHistory[]);

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-dark-700">
        <div className="flex items-center gap-3 mb-2">
          <History size={32} className="text-primary-400" />
          <h1 className="text-3xl font-bold">播放历史</h1>
        </div>
        <p className="text-gray-400">
          共 {uniqueHistory.length} 首播放过的歌曲
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {uniqueHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <History size={48} className="mb-4 opacity-50" />
            <p className="mb-2">还没有播放记录</p>
            <p className="text-sm">前往音乐库开始播放音乐</p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 px-3 py-2 text-xs text-gray-400 uppercase tracking-wider border-b border-dark-700">
              <span className="w-6 text-center">#</span>
              <span className="flex-1">标题</span>
              <span className="w-32 hidden md:block">歌手</span>
              <span className="w-28 text-right">播放时间</span>
            </div>

            {uniqueHistory.map((item, index) => {
              const song = getSongById(item.songId);
              if (!song) return null;

              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-dark-800 transition-colors cursor-pointer group"
                  onClick={() => playSong(song)}
                >
                  <span className="text-sm text-gray-400 w-6 text-center">
                    {index + 1}
                  </span>

                  <img
                    src={song.cover}
                    alt={song.title}
                    className="w-12 h-12 rounded object-cover flex-shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{song.title}</p>
                    <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                  </div>

                  <div className="hidden md:block w-32 text-sm text-gray-400">
                    {song.category}
                  </div>

                  <div className="flex items-center gap-2 w-28 justify-end">
                    <Clock size={14} className="text-gray-500" />
                    <span className="text-sm text-gray-400">
                      {formatTime(item.playedAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
