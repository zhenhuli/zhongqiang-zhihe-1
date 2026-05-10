"use client";

import { useEffect, useRef } from "react";
import { usePlayer } from "@/context/PlayerContext";

export default function LyricsView() {
  const { state } = usePlayer();
  const lyricsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lyricsContainerRef.current && state.currentLyricIndex >= 0) {
      const activeLine = lyricsContainerRef.current.children[
        state.currentLyricIndex
      ] as HTMLElement;
      if (activeLine) {
        const containerHeight = lyricsContainerRef.current.clientHeight;
        const lineTop = activeLine.offsetTop;
        const lineHeight = activeLine.offsetHeight;
        const scrollTo = lineTop - containerHeight / 2 + lineHeight / 2;
        
        lyricsContainerRef.current.scrollTo({
          top: Math.max(0, scrollTo),
          behavior: "smooth",
        });
      }
    }
  }, [state.currentLyricIndex]);

  if (!state.currentSong || state.lyrics.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">暂无歌词</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center h-full">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">{state.currentSong.title}</h2>
        <p className="text-gray-400">{state.currentSong.artist}</p>
      </div>

      <div
        ref={lyricsContainerRef}
        className="flex-1 w-full max-w-2xl overflow-y-auto px-8"
        style={{ scrollPaddingTop: "50%" }}
      >
        <div className="py-32">
          {state.lyrics.map((line, index) => (
            <p
              key={index}
              className={`lyrics-line text-center py-3 transition-all duration-300 ${
                index === state.currentLyricIndex
                  ? "active text-primary-400 text-xl font-semibold scale-110"
                  : "text-gray-400 text-base"
              }`}
            >
              {line.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
