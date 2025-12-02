export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number; // in seconds
  url?: string; // For local files
  isLocal?: boolean;
  genre?: string;
}

export interface Playlist {
  id: string;
  title: string;
  coverUrl: string;
  description: string;
  songs: Song[];
}

export type ScreenState = 'home' | 'search' | 'library' | 'player';

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  history: Song[];
  volume: number;
  progress: number; // 0 to 1
  currentTime: number; // in seconds
}