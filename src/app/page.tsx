"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Music } from "lucide-react";
import { Song, Playlist as PlaylistType } from "@/types";
import { usePlayer } from "@/context/PlayerContext";
import SongCard from "@/components/SongCard";
import Modal from "@/components/Modal";

interface SongsResponse {
  songs: Song[];
  artists: string[];
  categories: string[];
}

export default function MusicLibraryPage() {
  const { state, addSongToPlaylist, loadPlaylists } = usePlayer();
  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showAddToPlaylist, setShowAddToPlaylist] = useState(false);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);

  useEffect(() => {
    fetchSongs();
    loadPlaylists();
  }, [loadPlaylists]);

  const fetchSongs = async () => {
    try {
      let url = "/api/songs";
      const params = new URLSearchParams();

      if (selectedArtist) {
        params.append("artist", selectedArtist);
      }
      if (selectedCategory) {
        params.append("category", selectedCategory);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      if (response.ok) {
        const data: SongsResponse | Song[] = await response.json();
        console.log("Fetched data:", data);
        if (Array.isArray(data)) {
          setSongs(data);
        } else {
          setSongs(data.songs);
          setArtists(data.artists);
          setCategories(data.categories);
        }
      }
    } catch (error) {
      console.error("Failed to fetch songs:", error);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, [selectedArtist, selectedCategory]);

  const filteredSongs = songs.filter(
    (song) =>
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddToPlaylist = (song: Song) => {
    setSelectedSong(song);
    setShowAddToPlaylist(true);
  };

  const handleSelectPlaylist = async (playlistId: string) => {
    if (selectedSong) {
      await addSongToPlaylist(playlistId, selectedSong.id);
      setShowAddToPlaylist(false);
      setSelectedSong(null);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-dark-700">
        <h1 className="text-3xl font-bold mb-6">音乐库</h1>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="搜索歌曲或歌手..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-dark-800 border border-dark-700 rounded-lg focus:outline-none focus:border-primary-500 text-white placeholder-gray-400"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            <select
              value={selectedArtist || ""}
              onChange={(e) => setSelectedArtist(e.target.value || null)}
              className="px-4 py-2 bg-dark-800 border border-dark-700 rounded-lg focus:outline-none focus:border-primary-500 text-white"
            >
              <option value="">所有歌手</option>
              {artists.map((artist) => (
                <option key={artist} value={artist}>
                  {artist}
                </option>
              ))}
            </select>

            <select
              value={selectedCategory || ""}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className="px-4 py-2 bg-dark-800 border border-dark-700 rounded-lg focus:outline-none focus:border-primary-500 text-white"
            >
              <option value="">所有分类</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Music size={16} />
          <span>共 {filteredSongs.length} 首歌曲</span>
          {(selectedArtist || selectedCategory) && (
            <button
              onClick={() => {
                setSelectedArtist(null);
                setSelectedCategory(null);
              }}
              className="text-primary-400 hover:text-primary-300 ml-2"
            >
              清除筛选
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {filteredSongs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Music size={48} className="mb-4 opacity-50" />
            <p>没有找到匹配的歌曲</p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredSongs.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                onAddToPlaylist={handleAddToPlaylist}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center gap-3 px-3 py-2 text-xs text-gray-400 uppercase tracking-wider border-b border-dark-700">
              <span className="w-6 text-center">#</span>
              <span className="flex-1">标题</span>
              <span className="w-32 hidden md:block">歌手</span>
              <span className="w-24 hidden lg:block">分类</span>
              <span className="w-16 text-right">时长</span>
            </div>
            {filteredSongs.map((song, index) => (
              <SongCard
                key={song.id}
                song={song}
                index={index}
                showIndex
                compact
                onAddToPlaylist={handleAddToPlaylist}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={showAddToPlaylist}
        onClose={() => {
          setShowAddToPlaylist(false);
          setSelectedSong(null);
        }}
        title="添加到歌单"
      >
        {selectedSong && (
          <div className="mb-4 p-3 bg-dark-700 rounded-lg">
            <p className="font-medium">{selectedSong.title}</p>
            <p className="text-sm text-gray-400">{selectedSong.artist}</p>
          </div>
        )}
        <div className="space-y-2">
          {state.playlists.length === 0 ? (
            <p className="text-gray-400 text-center py-4">暂无歌单</p>
          ) : (
            state.playlists.map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => handleSelectPlaylist(playlist.id)}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-dark-700 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded bg-dark-600 flex items-center justify-center">
                  <Music size={18} className="text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{playlist.name}</p>
                  <p className="text-xs text-gray-400">
                    {playlist.songs.length} 首歌曲
                  </p>
                </div>
                <Plus size={18} className="text-gray-400" />
              </button>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
