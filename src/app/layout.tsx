import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PlayerProvider } from "@/context/PlayerContext";
import Sidebar from "@/components/Sidebar";
import Player from "@/components/Player";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MusicHub - 在线音乐播放器",
  description: "一个功能丰富的在线音乐播放器应用",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <PlayerProvider>
          <div className="flex h-screen bg-dark-900">
            <Sidebar />
            <main className="flex-1 ml-0 lg:ml-64 pb-24 overflow-hidden">
              {children}
            </main>
            <Player />
          </div>
        </PlayerProvider>
      </body>
    </html>
  );
}
