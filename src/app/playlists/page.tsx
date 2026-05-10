"use client";

import { useState, useEffect } from "react";
import { Plus, Music, Edit2, Trash2, X } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { Song, Playlist } from "@/types";
import PlaylistCard from "@/components/PlaylistCard";
import SongCard from "@/components/SongCard";
import Modal from "@/components/Modal";
import { getSongs } from "@/lib/dataStore";

export default function PlaylistsPage() {
  const { state, loadPlaylists, createPlaylist, deletePlaylist, removeSongFromPlaylist, addSongToPlaylist } = usePlayer();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistDesc, setNewPlaylistDesc] = useState("");
  const [showAddSongModal, setShowAddSongModal] = useState(false);
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadPlaylists();
    setAllSongs(getSongs());
  }, [loadPlaylists]);

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    await createPlaylist(newPlaylistName, newPlaylistDesc);
    setNewPlaylistName("");
    setNewPlaylistDesc("");
    setShowCreateModal(false);
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    if (confirm("确定要删除这个歌单吗？")) {
      await deletePlaylist(playlistId);
      if (selectedPlaylist?.id === playlistId) {
        setShowDetailModal(false);
        setSelectedPlaylist(null);
      }
    }
  };

  const handleOpenPlaylist = (playlist: Playlist) => {
    setSelectedPlaylist(playlist);
    setShowDetailModal(true);
  };

  const handleRemoveSong = async (songId: string) => {
    if (selectedPlaylist) {
      await removeSongFromPlaylist(selectedPlaylist.id, songId);
      await loadPlaylists();
      const updated = state.playlists.find((p) => p.id === selectedPlaylist.id);
      if (updated) {
        setSelectedPlaylist(updated);
      }
    }
  };

  const handleAddSong = async (songId: string) => {
    if (selectedPlaylist) {
      await addSongToPlaylist(selectedPlaylist.id, songId);
      await loadPlaylists();
      const updated = state.playlists.find((p) => p.id === selectedPlaylist.id);
      if (updated) {
        setSelectedPlaylist(updated);
      }
    }
  };

  const filteredSongs = allSongs.filter(
    (song) =>
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const playlistSongs = selectedPlaylist
    ? selectedPlaylist.songs
        .map((id) => allSongs.find((s) => s.id === id))
        .filter(Boolean) as Song[]
    : [];

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-dark-700">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">我的歌单</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
          >
            <Plus size={18} />
            创建歌单
          </button>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Music size={16} />
          <span>共 {state.playlists.length} 个歌单</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {state.playlists.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Music size={48} className="mb-4 opacity-50" />
            <p className="mb-2">还没有创建歌单</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-primary-400 hover:text-primary-300"
            >
              创建第一个歌单
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {state.playlists.map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                onPlay={() => {}}
                onEdit={() => handleOpenPlaylist(playlist)}
                onDelete={() => handleDeletePlaylist(playlist.id)}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="创建新歌单"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              歌单名称 *
            </label>
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="输入歌单名称"
              className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 text-white placeholder-gray-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              描述
            </label>
            <textarea
              value={newPlaylistDesc}
              onChange={(e) => setNewPlaylistDesc(e.target.value)}
              placeholder="输入歌单描述（可选）"
              rows={3}
              className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 text-white placeholder-gray-400 resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleCreatePlaylist}
              disabled={!newPlaylistName.trim()}
              className="px-4 py-2 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              创建
            </button>
          </div>
        </div>
      </Modal>

      {selectedPlaylist && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedPlaylist(null);
          }}
          title={selectedPlaylist.name}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">
                {selectedPlaylist.description || "暂无描述"}
              </p>
              <p className="text-sm text-gray-400">
                {playlistSongs.length} 首歌曲
              </p>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowAddSongModal(true)}
                className="flex items-center gap-1 text-sm text-primary-400 hover:text-primary-300"
              >
                <Plus size={14} />
                添加歌曲
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-1">
              {playlistSongs.length === 0 ? (
                <p className="text-center text-gray-400 py-8">
                  歌单还没有歌曲，添加一些吧
                </p>
              ) : (
                playlistSongs.map((song) => (
                  <div
                    key={song.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-700 transition-colors group"
                  >
                    <img
                      src={song.cover}
                      alt={song.title}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{song.title}</p>
                      <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveSong(song.id)}
                      className="p-1 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </Modal>
      )}

      {selectedPlaylist && (
        <Modal
          isOpen={showAddSongModal}
          onClose={() => setShowAddSongModal(false)}
          title="添加歌曲"
        >
          <div className="space-y-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索歌曲..."
                className="w-full px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 text-white placeholder-gray-400"
              />
            </div>

            <div className="max-h-80 overflow-y-auto space-y-1">
              {filteredSongs.map((song) => {
                const isInPlaylist = selectedPlaylist.songs.includes(song.id);
                return (
                  <div
                    key={song.id}
                    className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                      isInPlaylist ? "opacity-50" : "hover:bg-dark-700"
                    }`}
                  >
                    <img
                      src={song.cover}
                      alt={song.title}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{song.title}</p>
                      <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                    </div>
                    {isInPlaylist ? (
                      <span className="text-xs text-primary-400">已添加</span>
                    ) : (
                      <button
                        onClick={() => handleAddSong(song.id)}
                        className="p-1 text-primary-400 hover:text-primary-300"
                      >
                        <Plus size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
