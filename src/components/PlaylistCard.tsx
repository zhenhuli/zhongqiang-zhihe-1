"use client";

import { useState } from "react";
import { Play, Heart, MoreHorizontal, Trash2, Edit2, Music } from "lucide-react";
import { Playlist } from "@/types";
import { usePlayer } from "@/context/PlayerContext";
import { getSongs } from "@/lib/dataStore";

interface PlaylistCardProps {
  playlist: Playlist;
  onPlay?: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
}

export default function PlaylistCard({
  playlist,
  onPlay,
  onDelete,
  onEdit,
}: PlaylistCardProps) {
  const { state, playSong, togglePlaylistFavorite } = usePlayer();
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const allSongs = getSongs();
  const playlistSongs = playlist.songs
    .map((id) => allSongs.find((s) => s.id === id))
    .filter(Boolean);

  const handlePlay = () => {
    if (playlistSongs.length > 0) {
      playSong(playlistSongs[0]!, playlistSongs as any);
    }
    onPlay?.();
  };

  const handleToggleFavorite = () => {
    togglePlaylistFavorite(playlist.id);
  };

  return (
    <div
      className="group relative bg-dark-800 rounded-xl p-4 cursor-pointer transition-all hover:bg-dark-700 hover:shadow-xl animate-fade-in"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowMenu(false);
      }}
    >
      <div className="relative aspect-square mb-4 overflow-hidden rounded-lg bg-dark-700">
        {playlist.songs.length > 0 && playlistSongs.length > 0 ? (
          <div className="grid grid-cols-2 grid-rows-2 h-full">
            {playlistSongs.slice(0, 4).map((song) =>
              song ? (
                <img
                  key={song.id}
                  src={song.cover}
                  alt={song.title}
                  className="w-full h-full object-cover"
                />
              ) : null
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <Music size={48} className="text-gray-500" />
          </div>
        )}

        <div
          className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <button
            onClick={handlePlay}
            className="p-4 bg-primary-500 rounded-full text-white hover:bg-primary-600 transition-transform hover:scale-110 shadow-lg"
            disabled={playlist.songs.length === 0}
          >
            <Play size={24} fill="currentColor" className="ml-0.5" />
          </button>
        </div>

        {playlist.isFavorite && (
          <button
            onClick={handleToggleFavorite}
            className="absolute top-2 left-2 p-1.5 bg-black/50 rounded-full text-red-500 hover:text-red-400"
          >
            <Heart size={16} fill="currentColor" />
          </button>
        )}

        <div className="absolute top-2 right-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1.5 bg-black/50 rounded-full text-white hover:bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <MoreHorizontal size={16} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-dark-700 rounded-lg shadow-xl py-1 min-w-32 z-10">
              <button
                onClick={() => {
                  handleToggleFavorite();
                  setShowMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-sm hover:bg-dark-600 flex items-center gap-2"
              >
                <Heart size={14} fill={playlist.isFavorite ? "currentColor" : "none"} />
                {playlist.isFavorite ? "取消收藏" : "收藏"}
              </button>
              {onEdit && (
                <button
                  onClick={() => {
                    onEdit();
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-dark-600 flex items-center gap-2"
                >
                  <Edit2 size={14} />
                  编辑
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => {
                    onDelete();
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-dark-600 flex items-center gap-2 text-red-400"
                >
                  <Trash2 size={14} />
                  删除
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <h3 className="font-semibold text-white truncate mb-1">{playlist.name}</h3>
      <p className="text-sm text-gray-400 truncate mb-1">
        {playlist.description || "暂无描述"}
      </p>
      <p className="text-xs text-gray-500">
        {playlist.songs.length} 首歌曲
      </p>
    </div>
  );
}
