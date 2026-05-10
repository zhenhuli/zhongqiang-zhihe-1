"use client";

import { useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Repeat1, Shuffle, Music, List, X, Loader2, AlertCircle } from "lucide-react";
import { usePlayer, PlayMode } from "@/context/PlayerContext";
import LyricsView from "@/components/LyricsView";

export default function Player() {
  const { state, togglePlay, playNext, playPrevious, setCurrentTime, setVolume, setPlayMode } = usePlayer();
  const [showLyrics, setShowLyrics] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!state.duration || isNaN(state.duration)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    setCurrentTime(percent * state.duration);
  };

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(percent);
  };

  const toggleMute = () => {
    if (state.volume > 0) {
      setVolume(0);
    } else {
      setVolume(0.7);
    }
  };

  const cyclePlayMode = () => {
    const modes: PlayMode[] = ["list", "single", "random"];
    const currentIndex = modes.indexOf(state.playMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setPlayMode(nextMode);
  };

  const getPlayModeIcon = () => {
    switch (state.playMode) {
      case "single":
        return <Repeat1 size={20} />;
      case "random":
        return <Shuffle size={20} />;
      default:
        return <Repeat size={20} />;
    }
  };

  const getPlayModeLabel = () => {
    switch (state.playMode) {
      case "single":
        return "单曲循环";
      case "random":
        return "随机播放";
      default:
        return "列表循环";
    }
  };

  const progressPercent = state.duration && !isNaN(state.duration)
    ? (state.currentTime / state.duration) * 100
    : 0;

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-dark-900 border-t border-dark-700 z-50">
        {state.error && (
          <div className="flex items-center gap-2 px-4 py-1 bg-red-500/20 text-red-400 text-sm">
            <AlertCircle size={14} />
            <span>{state.error}</span>
          </div>
        )}

        <div
          className="progress-bar mx-4 mt-2 cursor-pointer"
          onClick={handleProgressClick}
        >
          {state.isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 size={12} className="animate-spin text-primary-400" />
            </div>
          )}
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {state.currentSong ? (
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <img
                src={state.currentSong.cover}
                alt={state.currentSong.title}
                className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
              />
              <div className="min-w-0">
                <p className="font-medium truncate">{state.currentSong.title}</p>
                <p className="text-sm text-gray-400 truncate">{state.currentSong.artist}</p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-4">
                <button
                  onClick={cyclePlayMode}
                  className={`p-2 rounded-full transition-colors ${
                    state.playMode !== "list" ? "text-primary-400" : "text-gray-400 hover:text-white"
                  }`}
                  title={getPlayModeLabel()}
                >
                  {getPlayModeIcon()}
                </button>

                <button
                  onClick={playPrevious}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  disabled={state.isLoading}
                >
                  <SkipBack size={24} fill="currentColor" />
                </button>

                <button
                  onClick={togglePlay}
                  className="p-3 bg-primary-500 rounded-full text-white hover:bg-primary-600 transition-colors disabled:opacity-50"
                  disabled={state.isLoading}
                >
                  {state.isLoading ? (
                    <Loader2 size={28} className="animate-spin" />
                  ) : state.isPlaying ? (
                    <Pause size={28} fill="currentColor" />
                  ) : (
                    <Play size={28} fill="currentColor" className="ml-0.5" />
                  )}
                </button>

                <button
                  onClick={playNext}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  disabled={state.isLoading}
                >
                  <SkipForward size={24} fill="currentColor" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowLyrics(!showLyrics)}
                    className={`p-2 rounded-full transition-colors ${
                      showLyrics ? "text-primary-400" : "text-gray-400 hover:text-white"
                    }`}
                    title="歌词"
                  >
                    <Music size={20} />
                  </button>
                  <button
                    onClick={() => setShowPlaylist(!showPlaylist)}
                    className={`p-2 rounded-full transition-colors ${
                      showPlaylist ? "text-primary-400" : "text-gray-400 hover:text-white"
                    }`}
                    title="播放列表"
                  >
                    <List size={20} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>{formatTime(state.currentTime)}</span>
                <span>/</span>
                <span>{formatTime(state.duration)}</span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-3 flex-1 justify-end">
              <button onClick={toggleMute} className="text-gray-400 hover:text-white">
                {state.volume > 0 ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </button>
              <div
                className="volume-bar cursor-pointer"
                onClick={handleVolumeClick}
              >
                <div
                  className="volume-fill"
                  style={{ width: `${state.volume * 100}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-4 text-gray-400 text-sm">
            <Music size={16} className="mr-2" />
            选择一首歌曲开始播放
          </div>
        )}
      </div>

      {showLyrics && state.currentSong && (
        <div className="fixed bottom-20 left-0 right-0 top-0 z-40 bg-dark-900/95 backdrop-blur-sm">
          <div className="flex justify-end p-4">
            <button
              onClick={() => setShowLyrics(false)}
              className="p-2 text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>
          </div>
          <LyricsView />
        </div>
      )}

      {showPlaylist && (
        <div className="fixed bottom-20 right-4 w-80 max-h-96 bg-dark-800 rounded-lg shadow-xl z-40 overflow-hidden border border-dark-700">
          <div className="flex items-center justify-between p-3 border-b border-dark-700">
            <h3 className="font-medium">播放列表</h3>
            <button
              onClick={() => setShowPlaylist(false)}
              className="text-gray-400 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {state.playlist.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                <Music size={32} className="mb-2 opacity-50" />
                <p className="text-sm">播放列表为空</p>
              </div>
            ) : (
              state.playlist.map((song, index) => (
                <div
                  key={song.id}
                  className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-dark-700 transition-colors ${
                    state.currentIndex === index ? "bg-primary-500/20" : ""
                  }`}
                >
                  <span className="text-sm text-gray-400 w-6">{index + 1}</span>
                  <img
                    src={song.cover}
                    alt={song.title}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm truncate ${state.currentIndex === index ? "text-primary-400" : ""}`}>
                      {song.title}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}
