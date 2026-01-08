// Type definitions for the Doom Browser Player

export enum GameState {
  LANDING = 'LANDING',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  ERROR = 'ERROR'
}

export enum ErrorType {
  NETWORK = 'NETWORK',
  INTEGRITY = 'INTEGRITY',
  ENGINE_CRASH = 'ENGINE_CRASH',
  STORAGE = 'STORAGE',
  BROWSER_COMPATIBILITY = 'BROWSER_COMPATIBILITY',
  UNKNOWN = 'UNKNOWN'
}

export interface GameMetadata {
  id: string;
  title: string;
  iwadUrl: string;
  iwadFilename: string;
  checksum: string;
  size: number;
  coverArt: string;
  description: string;
  legalInfo: string;
  purchaseUrl?: string;
}

export interface WADCacheEntry {
  filename: string;
  data: ArrayBuffer;
  checksum: string;
  timestamp: number;
  size: number;
}

export interface LoadingProgress {
  phase: 'download' | 'verify' | 'mount' | 'initialize';
  percent: number;
  message: string;
}

export interface AppError {
  type: ErrorType;
  message: string;
  details?: string;
  timestamp: number;
  recoverable: boolean;
}

export interface PerformanceMetrics {
  fps: number;
  memoryUsage?: number;
  loadTimes: {
    download?: number;
    verification?: number;
    initialization?: number;
  };
}

export interface Settings {
  volume: {
    sfx: number;
    music: number;
  };
  resolution: string;
  debug: boolean;
}

export interface EmscriptenModule {
  canvas: HTMLCanvasElement;
  print: (text: string) => void;
  printErr: (text: string) => void;
  setStatus: (text: string) => void;
  hideConsole: () => void;
  showConsole: () => void;
  captureMouse: () => void;
  onRuntimeInitialized: () => void;
  arguments: string[];
  FS?: {
    writeFile: (path: string, data: ArrayBuffer) => void;
    readFile: (path: string) => Uint8Array;
    unlink: (path: string) => void;
  };
}

declare global {
  interface Window {
    Module: EmscriptenModule;
  }
}
