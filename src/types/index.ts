export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number;
  category: string;
  cover: string;
  lyrics: LyricLine[];
  audioUrl: string;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  cover: string;
  songs: string[];
  createdAt: number;
  isFavorite: boolean;
}

export interface PlayHistory {
  id: string;
  songId: string;
  playedAt: number;
  progress: number;
}
