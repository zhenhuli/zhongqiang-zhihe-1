"use client";

import { usePathname } from "next/navigation";
import { Music, ListMusic, History, Heart, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { usePlayer } from "@/context/PlayerContext";

const navItems = [
  { path: "/", icon: Music, label: "音乐库" },
  { path: "/playlists", icon: ListMusic, label: "歌单" },
  { path: "/favorites", icon: Heart, label: "收藏" },
  { path: "/history", icon: History, label: "播放历史" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { state } = usePlayer();

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2 bg-dark-800 rounded-lg lg:hidden"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-dark-900 border-r border-dark-700 z-40 transform transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6">
          <h1 className="text-2xl font-bold text-primary-400 flex items-center gap-2">
            <Music size={28} />
            MusicHub
          </h1>
        </div>

        <nav className="mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary-500/20 text-primary-400 border-r-2 border-primary-400"
                    : "text-gray-400 hover:text-white hover:bg-dark-800"
                }`}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-dark-700">
          {state.currentSong && (
            <div className="flex items-center gap-3 p-2 bg-dark-800 rounded-lg">
              <img
                src={state.currentSong.cover}
                alt={state.currentSong.title}
                className="w-12 h-12 rounded object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{state.currentSong.title}</p>
                <p className="text-xs text-gray-400 truncate">{state.currentSong.artist}</p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
