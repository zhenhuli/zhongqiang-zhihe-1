"use client";

import { useState } from "react";
import { Play, Pause, Plus, MoreHorizontal, Clock } from "lucide-react";
import { Song } from "@/types";
import { usePlayer } from "@/context/PlayerContext";

interface SongCardProps {
  song: Song;
  index?: number;
  showIndex?: boolean;
  compact?: boolean;
  onAddToPlaylist?: (song: Song) => void;
}

export default function SongCard({
  song,
  index,
  showIndex = false,
  compact = false,
  onAddToPlaylist,
}: SongCardProps) {
  const { state, playSong, togglePlay } = usePlayer();
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const isCurrentSong = state.currentSong?.id === song.id;

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handlePlay = () => {
    if (isCurrentSong) {
      togglePlay();
    } else {
      playSong(song);
    }
  };

  if (compact) {
    return (
      <div
        className={`flex items-center gap-3 p-3 rounded-lg transition-colors cursor-pointer ${
          isCurrentSong ? "bg-primary-500/20" : "hover:bg-dark-800"
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setShowMenu(false);
        }}
      >
        {showIndex && (
          <span className="text-sm text-gray-400 w-6 text-center">
            {isHovered || isCurrentSong ? (
              <button onClick={handlePlay} className="text-primary-400">
                {isCurrentSong && state.isPlaying ? (
                  <Pause size={14} />
                ) : (
                  <Play size={14} />
                )}
              </button>
            ) : (
              (index ?? 0) + 1
            )}
          </span>
        )}

        <img
          src={song.cover}
          alt={song.title}
          className="w-10 h-10 rounded object-cover flex-shrink-0"
        />

        <div className="flex-1 min-w-0">
          <p
            className={`text-sm font-medium truncate ${
              isCurrentSong ? "text-primary-400" : "text-white"
            }`}
          >
            {song.title}
          </p>
          <p className="text-xs text-gray-400 truncate">{song.artist}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Clock size={12} />
            {formatDuration(song.duration)}
          </span>

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-gray-400 hover:text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreHorizontal size={16} />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 bg-dark-700 rounded-lg shadow-xl py-1 min-w-32 z-10">
                {onAddToPlaylist && (
                  <button
                    onClick={() => {
                      onAddToPlaylist(song);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-dark-600 flex items-center gap-2"
                  >
                    <Plus size={14} />
                    添加到歌单
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="group relative bg-dark-800 rounded-xl p-4 cursor-pointer transition-all hover:bg-dark-700 hover:shadow-xl animate-fade-in"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-square mb-4 overflow-hidden rounded-lg">
        <img
          src={song.cover}
          alt={song.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
        />

        <div
          className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <button
            onClick={handlePlay}
            className="p-4 bg-primary-500 rounded-full text-white hover:bg-primary-600 transition-transform hover:scale-110 shadow-lg"
          >
            {isCurrentSong && state.isPlaying ? (
              <Pause size={24} fill="currentColor" />
            ) : (
              <Play size={24} fill="currentColor" className="ml-0.5" />
            )}
          </button>
        </div>

        {isCurrentSong && (
          <div className="absolute top-2 right-2 px-2 py-1 bg-primary-500 rounded text-xs font-medium">
            播放中
          </div>
        )}
      </div>

      <h3 className="font-semibold text-white truncate mb-1">{song.title}</h3>
      <p className="text-sm text-gray-400 truncate">{song.artist}</p>
      <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
        <span>{song.category}</span>
        <span>{formatDuration(song.duration)}</span>
      </div>
    </div>
  );
}
