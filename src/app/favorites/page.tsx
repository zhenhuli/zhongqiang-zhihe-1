"use client";

import { useEffect } from "react";
import { Heart, Music } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { Song } from "@/types";
import PlaylistCard from "@/components/PlaylistCard";
import { getSongs } from "@/lib/dataStore";

export default function FavoritesPage() {
  const { state, loadPlaylists } = usePlayer();

  useEffect(() => {
    loadPlaylists();
  }, [loadPlaylists]);

  const favoritePlaylists = state.playlists.filter((p) => p.isFavorite);

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-dark-700">
        <div className="flex items-center gap-3 mb-2">
          <Heart size={32} className="text-red-500" fill="currentColor" />
          <h1 className="text-3xl font-bold">我的收藏</h1>
        </div>
        <p className="text-gray-400">
          共 {favoritePlaylists.length} 个收藏的歌单
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {favoritePlaylists.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Heart size={48} className="mb-4 opacity-50" />
            <p className="mb-2">还没有收藏任何歌单</p>
            <p className="text-sm">前往歌单页面，点击收藏按钮来收藏歌单</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {favoritePlaylists.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
