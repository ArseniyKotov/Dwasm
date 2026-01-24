// WAD File Types
export interface WADHeader {
  type: 'IWAD' | 'PWAD';
  numLumps: number;
  directoryOffset: number;
}

export interface WADLump {
  offset: number;
  size: number;
  name: string;
}

export interface WADFile {
  id: string;
  name: string;
  size: number;
  type: 'IWAD' | 'PWAD';
  uploadedAt: Date;
  data: ArrayBuffer;
  header: WADHeader;
  lumps: WADLump[];
  validated: boolean;
}

export interface WADValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  info: {
    type: 'IWAD' | 'PWAD' | null;
    numLumps: number;
    fileSize: number;
    hasRequiredLumps: boolean;
  };
}

// Game Configuration Types
export interface GamePreset {
  id: string;
  name: string;
  description: string;
  iwadRequired: string[];
  defaultArgs: string[];
  skillLevels: SkillLevel[];
}

export interface SkillLevel {
  level: number;
  name: string;
  description: string;
}

export interface CustomConfig {
  args: string[];
  fastMonsters: boolean;
  noMonsters: boolean;
  respawnMonsters: boolean;
  turboSpeed: number;
  skillLevel: number;
  warpEpisode?: number;
  warpMap?: number;
}

export interface GameConfiguration {
  preset?: GamePreset;
  customConfig: CustomConfig;
  iwad: string; // WAD file ID
  pwads: string[]; // WAD file IDs
}

// Engine Types
export interface EngineLoadOptions {
  wasmPath: string;
  jsPath: string;
  dataPath?: string;
  memoryInitialSize?: number;
  memoryMaxSize?: number;
  stackSize?: number;
}

export interface EngineStatus {
  loaded: boolean;
  initialized: boolean;
  running: boolean;
  error: string | null;
}

export interface EngineModule {
  print?: (text: string) => void;
  printErr?: (text: string) => void;
  canvas?: HTMLCanvasElement;
  setStatus?: (text: string) => void;
  hideConsole?: () => void;
  showConsole?: () => void;
  arguments?: string[];
  preRun?: Array<() => void>;
  postRun?: Array<() => void>;
  onRuntimeInitialized?: () => void;
  FS?: EmscriptenFileSystem;
}

export interface EmscriptenFileSystem {
  writeFile(path: string, data: Uint8Array | string): void;
  readFile(path: string, opts?: { encoding?: string }): Uint8Array | string;
  unlink(path: string): void;
  mkdir(path: string): void;
  readdir(path: string): string[];
  stat(path: string): { size: number; mode: number; mtime: Date };
}

// Save File Types
export interface SaveFile {
  id: string;
  slot: number;
  name: string;
  wadCombination: string; // Hash of IWAD + PWADs
  wadFiles: string[]; // Names of WAD files
  createdAt: Date;
  updatedAt: Date;
  data: ArrayBuffer;
  metadata: SaveFileMetadata;
}

export interface SaveFileMetadata {
  mapName: string;
  episodeNum?: number;
  mapNum: number;
  skillLevel: number;
  playTime: number; // in seconds
  kills: number;
  items: number;
  secrets: number;
  screenshot?: string; // base64 encoded
}

export interface SaveSlot {
  slot: number;
  occupied: boolean;
  saveFile?: SaveFile;
}

// Browser Compatibility Types
export interface BrowserFeatures {
  webAssembly: boolean;
  indexedDB: boolean;
  webGL: boolean;
  webAudio: boolean;
  fullscreen: boolean;
  pointerLock: boolean;
  gamepad: boolean;
  localStorage: boolean;
}

export interface BrowserCompatibility {
  supported: boolean;
  features: BrowserFeatures;
  warnings: string[];
  browserName: string;
  browserVersion: string;
}

// Permission Types
export type PermissionType = 'fullscreen' | 'audio' | 'pointerLock';

export interface PermissionStatus {
  type: PermissionType;
  granted: boolean;
  requested: boolean;
  error?: string;
}

// UI State Types
export interface UIState {
  loading: boolean;
  error: string | null;
  view: 'upload' | 'config' | 'game' | 'saves' | 'settings' | 'help';
}

// IndexedDB Schema Types
export interface DBSchema {
  wads: {
    key: string;
    value: WADFile;
    indexes: { 'by-type': string; 'by-date': Date };
  };
  saves: {
    key: string;
    value: SaveFile;
    indexes: { 'by-wad-combination': string; 'by-slot': number; 'by-date': Date };
  };
  config: {
    key: string;
    value: any;
  };
}

// Performance and Quality Types
export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  dropped: number;
  stability: 'stable' | 'unstable' | 'poor';
}

export interface QualitySettings {
  resolution: number;
  filtering: 'nearest' | 'linear';
  renderMode: 'software' | 'webgl';
  shadows: boolean;
  particles: boolean;
}

export type QualityPreset = 'ultra' | 'high' | 'medium' | 'low' | 'potato';

// Audio Types
export interface AudioSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  enabled: boolean;
  musicSynthType: 'opl2' | 'timidity' | 'native';
}

// Storage Types
export interface StorageQuotaInfo {
  usage: number;
  quota: number;
  available: number;
  percentage: number;
  supported: boolean;
}

export interface StorageBreakdown {
  wads: number;
  saves: number;
  config: number;
  total: number;
}

// Gamepad Types
export interface GamepadState {
  id: string;
  index: number;
  connected: boolean;
  buttons: boolean[];
  axes: number[];
  timestamp: number;
}

// Touch Control Types
export interface VirtualJoystickState {
  x: number;
  y: number;
  angle: number;
  distance: number;
}

// Loading Progress Types
export interface LoadProgress {
  loaded: number;
  total: number;
  percentage: number;
  stage: 'downloading' | 'compiling' | 'instantiating' | 'complete';
  message: string;
}

// Error Guidance Types
export interface ErrorGuidance {
  title: string;
  message: string;
  suggestions: string[];
  severity: 'error' | 'warning' | 'info';
  helpUrl?: string;
}
