"use client";

import React, { createContext, useContext, useReducer, useCallback, useRef, useEffect } from "react";
import { Song, LyricLine, Playlist } from "@/types";

export type PlayMode = "single" | "list" | "random";

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playMode: PlayMode;
  playlist: Song[];
  currentIndex: number;
  lyrics: LyricLine[];
  currentLyricIndex: number;
  playlists: Playlist[];
  isLoading: boolean;
  error: string | null;
}

type PlayerAction =
  | { type: "SET_CURRENT_SONG"; payload: Song | null }
  | { type: "SET_PLAYING"; payload: boolean }
  | { type: "SET_CURRENT_TIME"; payload: number }
  | { type: "SET_DURATION"; payload: number }
  | { type: "SET_VOLUME"; payload: number }
  | { type: "SET_PLAY_MODE"; payload: PlayMode }
  | { type: "SET_PLAYLIST"; payload: Song[] }
  | { type: "SET_CURRENT_INDEX"; payload: number }
  | { type: "SET_LYRICS"; payload: LyricLine[] }
  | { type: "SET_CURRENT_LYRIC_INDEX"; payload: number }
  | { type: "SET_PLAYLISTS"; payload: Playlist[] }
  | { type: "ADD_TO_PLAYLIST"; payload: Song }
  | { type: "PLAY_NEXT" }
  | { type: "PLAY_PREVIOUS" }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null };

const initialState: PlayerState = {
  currentSong: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.7,
  playMode: "list",
  playlist: [],
  currentIndex: -1,
  lyrics: [],
  currentLyricIndex: -1,
  playlists: [],
  isLoading: false,
  error: null,
};

function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case "SET_CURRENT_SONG":
      return { ...state, currentSong: action.payload };
    case "SET_PLAYING":
      return { ...state, isPlaying: action.payload };
    case "SET_CURRENT_TIME":
      return { ...state, currentTime: action.payload };
    case "SET_DURATION":
      return { ...state, duration: action.payload };
    case "SET_VOLUME":
      return { ...state, volume: action.payload };
    case "SET_PLAY_MODE":
      return { ...state, playMode: action.payload };
    case "SET_PLAYLIST":
      return { ...state, playlist: action.payload };
    case "SET_CURRENT_INDEX":
      return { ...state, currentIndex: action.payload };
    case "SET_LYRICS":
      return { ...state, lyrics: action.payload, currentLyricIndex: -1 };
    case "SET_CURRENT_LYRIC_INDEX":
      return { ...state, currentLyricIndex: action.payload };
    case "SET_PLAYLISTS":
      return { ...state, playlists: action.payload };
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "ADD_TO_PLAYLIST": {
      if (state.playlist.find((s) => s.id === action.payload.id)) {
        return state;
      }
      return { ...state, playlist: [...state.playlist, action.payload] };
    }
    case "PLAY_NEXT": {
      if (state.playlist.length === 0) return state;
      let nextIndex: number;
      if (state.playMode === "random") {
        nextIndex = Math.floor(Math.random() * state.playlist.length);
      } else {
        nextIndex = (state.currentIndex + 1) % state.playlist.length;
      }
      const nextSong = state.playlist[nextIndex];
      return {
        ...state,
        currentSong: nextSong,
        currentIndex: nextIndex,
        currentTime: 0,
        duration: nextSong.duration,
        lyrics: nextSong.lyrics,
        currentLyricIndex: -1,
      };
    }
    case "PLAY_PREVIOUS": {
      if (state.playlist.length === 0) return state;
      let prevIndex: number;
      if (state.playMode === "random") {
        prevIndex = Math.floor(Math.random() * state.playlist.length);
      } else {
        prevIndex = (state.currentIndex - 1 + state.playlist.length) % state.playlist.length;
      }
      const prevSong = state.playlist[prevIndex];
      return {
        ...state,
        currentSong: prevSong,
        currentIndex: prevIndex,
        currentTime: 0,
        duration: prevSong.duration,
        lyrics: prevSong.lyrics,
        currentLyricIndex: -1,
      };
    }
    default:
      return state;
  }
}

interface PlayerContextType {
  state: PlayerState;
  audioRef: React.RefObject<HTMLAudioElement>;
  playSong: (song: Song, playlist?: Song[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  setCurrentTime: (time: number) => void;
  setVolume: (volume: number) => void;
  setPlayMode: (mode: PlayMode) => void;
  loadPlaylists: () => Promise<void>;
  createPlaylist: (name: string, description: string) => Promise<void>;
  addSongToPlaylist: (playlistId: string, songId: string) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songId: string) => Promise<void>;
  deletePlaylist: (playlistId: string) => Promise<void>;
  togglePlaylistFavorite: (playlistId: string) => Promise<void>;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, initialState);
  const audioRef = useRef<HTMLAudioElement>(null);
  const lyricsRef = useRef<LyricLine[]>([]);
  const currentLyricIndexRef = useRef<number>(-1);

  useEffect(() => {
    lyricsRef.current = state.lyrics;
  }, [state.lyrics]);

  useEffect(() => {
    currentLyricIndexRef.current = state.currentLyricIndex;
  }, [state.currentLyricIndex]);

  const loadPlaylists = useCallback(async () => {
    try {
      const response = await fetch("/api/playlists");
      if (response.ok) {
        const playlists = await response.json();
        dispatch({ type: "SET_PLAYLISTS", payload: playlists });
      }
    } catch (error) {
      console.error("Failed to load playlists:", error);
    }
  }, []);

  const createPlaylist = useCallback(async (name: string, description: string) => {
    try {
      const response = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", name, description }),
      });
      if (response.ok) {
        await loadPlaylists();
      }
    } catch (error) {
      console.error("Failed to create playlist:", error);
    }
  }, [loadPlaylists]);

  const addSongToPlaylist = useCallback(async (playlistId: string, songId: string) => {
    try {
      const response = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "addSong", id: playlistId, songId }),
      });
      if (response.ok) {
        await loadPlaylists();
      }
    } catch (error) {
      console.error("Failed to add song to playlist:", error);
    }
  }, [loadPlaylists]);

  const removeSongFromPlaylist = useCallback(async (playlistId: string, songId: string) => {
    try {
      const response = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "removeSong", id: playlistId, songId }),
      });
      if (response.ok) {
        await loadPlaylists();
      }
    } catch (error) {
      console.error("Failed to remove song from playlist:", error);
    }
  }, [loadPlaylists]);

  const deletePlaylist = useCallback(async (playlistId: string) => {
    try {
      const response = await fetch(`/api/playlists?id=${playlistId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        await loadPlaylists();
      }
    } catch (error) {
      console.error("Failed to delete playlist:", error);
    }
  }, [loadPlaylists]);

  const togglePlaylistFavorite = useCallback(async (playlistId: string) => {
    try {
      const response = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggleFavorite", id: playlistId }),
      });
      if (response.ok) {
        await loadPlaylists();
      }
    } catch (error) {
      console.error("Failed to toggle playlist favorite:", error);
    }
  }, [loadPlaylists]);

  const playSongInternal = useCallback(async (song: Song) => {
    const audio = audioRef.current;
    if (!audio) {
      console.error("Audio element not available");
      return;
    }

    try {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "SET_ERROR", payload: null });
      dispatch({ type: "SET_DURATION", payload: song.duration });
      dispatch({ type: "SET_CURRENT_TIME", payload: 0 });

      console.log("Playing song:", song.title, "URL:", song.audioUrl, "Duration:", song.duration);

      if (audio.src !== song.audioUrl) {
        audio.src = song.audioUrl;
        audio.load();
      }

      audio.currentTime = 0;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        await playPromise;
        dispatch({ type: "SET_PLAYING", payload: true });
        console.log("Started playing:", song.title);
      }
    } catch (error) {
      console.error("Playback error:", error);
      dispatch({ type: "SET_ERROR", payload: error instanceof Error ? error.message : "播放失败" });
      dispatch({ type: "SET_PLAYING", payload: false });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const playSong = useCallback(
    (song: Song, playlist?: Song[]) => {
      console.log("playSong called with:", song.title);

      if (playlist) {
        dispatch({ type: "SET_PLAYLIST", payload: playlist });
        const index = playlist.findIndex((s) => s.id === song.id);
        dispatch({ type: "SET_CURRENT_INDEX", payload: index >= 0 ? index : 0 });
      } else {
        dispatch({ type: "ADD_TO_PLAYLIST", payload: song });
        const newIndex = state.playlist.length;
        dispatch({ type: "SET_CURRENT_INDEX", payload: newIndex });
      }

      dispatch({ type: "SET_CURRENT_SONG", payload: song });
      dispatch({ type: "SET_LYRICS", payload: song.lyrics });
      dispatch({ type: "SET_CURRENT_TIME", payload: 0 });
      dispatch({ type: "SET_DURATION", payload: song.duration });

      playSongInternal(song);
    },
    [state.playlist, playSongInternal]
  );

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (state.isPlaying) {
      audio.pause();
      dispatch({ type: "SET_PLAYING", payload: false });
    } else {
      if (audio.src) {
        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "SET_ERROR", payload: null });
          const playPromise = audio.play();
          if (playPromise !== undefined) {
            await playPromise;
          }
          dispatch({ type: "SET_PLAYING", payload: true });
        } catch (error) {
          console.error("Play toggle error:", error);
          dispatch({
            type: "SET_ERROR",
            payload: error instanceof Error ? error.message : "播放失败",
          });
          dispatch({ type: "SET_PLAYING", payload: false });
        } finally {
          dispatch({ type: "SET_LOADING", payload: false });
        }
      }
    }
  }, [state.isPlaying]);

  const playNext = useCallback(() => {
    if (state.playMode === "single" && state.currentSong) {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        dispatch({ type: "SET_CURRENT_TIME", payload: 0 });
        dispatch({ type: "SET_PLAYING", payload: true });
      }
      return;
    }

    if (state.playlist.length === 0) return;

    let nextIndex: number;
    if (state.playMode === "random") {
      nextIndex = Math.floor(Math.random() * state.playlist.length);
    } else {
      nextIndex = (state.currentIndex + 1) % state.playlist.length;
    }

    const nextSong = state.playlist[nextIndex];
    if (nextSong) {
      dispatch({ type: "PLAY_NEXT" });
      playSongInternal(nextSong);
    }
  }, [state.playMode, state.currentSong, state.playlist, state.currentIndex, playSongInternal]);

  const playPrevious = useCallback(() => {
    if (state.playlist.length === 0) return;

    let prevIndex: number;
    if (state.playMode === "random") {
      prevIndex = Math.floor(Math.random() * state.playlist.length);
    } else {
      prevIndex = (state.currentIndex - 1 + state.playlist.length) % state.playlist.length;
    }

    const prevSong = state.playlist[prevIndex];
    if (prevSong) {
      dispatch({ type: "PLAY_PREVIOUS" });
      playSongInternal(prevSong);
    }
  }, [state.playMode, state.playlist, state.currentIndex, playSongInternal]);

  const setCurrentTime = useCallback((time: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = time;
      dispatch({ type: "SET_CURRENT_TIME", payload: time });
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
    }
    dispatch({ type: "SET_VOLUME", payload: volume });
  }, []);

  const setPlayMode = useCallback((mode: PlayMode) => {
    dispatch({ type: "SET_PLAY_MODE", payload: mode });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    console.log("Setting up audio event listeners");

    audio.volume = state.volume;

    const handleTimeUpdate = () => {
      dispatch({ type: "SET_CURRENT_TIME", payload: audio.currentTime });

      const lyrics = lyricsRef.current;
      if (lyrics.length > 0) {
        let newIndex = -1;
        for (let i = lyrics.length - 1; i >= 0; i--) {
          if (audio.currentTime >= lyrics[i].time) {
            newIndex = i;
            break;
          }
        }
        if (newIndex !== currentLyricIndexRef.current) {
          dispatch({ type: "SET_CURRENT_LYRIC_INDEX", payload: newIndex });
        }
      }
    };

    const handleLoadedMetadata = () => {
      console.log("Audio metadata loaded, duration:", audio.duration);
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        dispatch({ type: "SET_DURATION", payload: audio.duration });
      }
    };

    const handleDurationChange = () => {
      console.log("Audio duration changed:", audio.duration);
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        dispatch({ type: "SET_DURATION", payload: audio.duration });
      }
    };

    const handleEnded = () => {
      console.log("Audio ended, playing next");
      playNext();
    };

    const handleError = (e: Event) => {
      const error = (e.target as HTMLAudioElement).error;
      console.error("Audio error:", error);
      dispatch({
        type: "SET_ERROR",
        payload: error?.message || "音频加载失败",
      });
      dispatch({ type: "SET_PLAYING", payload: false });
    };

    const handleLoadStart = () => {
      console.log("Audio load started");
      dispatch({ type: "SET_LOADING", payload: true });
    };

    const handleCanPlay = () => {
      console.log("Audio can play");
      dispatch({ type: "SET_LOADING", payload: false });
    };

    const handlePlaying = () => {
      console.log("Audio playing");
      dispatch({ type: "SET_PLAYING", payload: true });
    };

    const handlePause = () => {
      console.log("Audio paused");
      dispatch({ type: "SET_PLAYING", payload: false });
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("durationchange", handleDurationChange);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);
    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("durationchange", handleDurationChange);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
    };
  }, [playNext, state.volume]);

  return (
    <PlayerContext.Provider
      value={{
        state,
        audioRef,
        playSong,
        togglePlay,
        playNext,
        playPrevious,
        setCurrentTime,
        setVolume,
        setPlayMode,
        loadPlaylists,
        createPlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        deletePlaylist,
        togglePlaylistFavorite,
      }}
    >
      {children}
      <audio ref={audioRef} preload="auto" />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return context;
}
