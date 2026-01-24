// Audio system integration with OPL2 synthesis and Timidity support
export interface AudioSettings {
  masterVolume: number; // 0-1
  musicVolume: number; // 0-1
  sfxVolume: number; // 0-1
  enabled: boolean;
  musicSynthType: 'opl2' | 'timidity' | 'native';
}

export interface AudioCapabilities {
  hasWebAudio: boolean;
  hasAudioContext: boolean;
  hasOPL2Support: boolean;
  hasTimiditySupport: boolean;
}

export class AudioManager {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private settings: AudioSettings;
  private initialized = false;

  constructor() {
    this.settings = {
      masterVolume: 0.8,
      musicVolume: 0.7,
      sfxVolume: 0.9,
      enabled: true,
      musicSynthType: 'opl2',
    };
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Create AudioContext
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error('Web Audio API not supported');
      }

      this.audioContext = new AudioContextClass();

      // Create gain nodes for volume control
      this.masterGain = this.audioContext.createGain();
      this.musicGain = this.audioContext.createGain();
      this.sfxGain = this.audioContext.createGain();

      // Connect gain nodes: music/sfx -> master -> destination
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.audioContext.destination);

      // Apply initial volumes
      this.applyVolumes();

      this.initialized = true;
      console.log('[AudioManager] Initialized successfully');
    } catch (error) {
      console.error('[AudioManager] Initialization failed:', error);
      throw error;
    }
  }

  async resume(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
      console.log('[AudioManager] Audio context resumed');
    }
  }

  getCapabilities(): AudioCapabilities {
    const hasWebAudio = typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined';
    
    return {
      hasWebAudio,
      hasAudioContext: this.audioContext !== null,
      hasOPL2Support: true, // Implemented in Dwasm engine
      hasTimiditySupport: true, // Implemented in Dwasm engine
    };
  }

  setMasterVolume(volume: number): void {
    this.settings.masterVolume = Math.max(0, Math.min(1, volume));
    this.applyVolumes();
    this.saveSettings();
  }

  setMusicVolume(volume: number): void {
    this.settings.musicVolume = Math.max(0, Math.min(1, volume));
    this.applyVolumes();
    this.saveSettings();
  }

  setSFXVolume(volume: number): void {
    this.settings.sfxVolume = Math.max(0, Math.min(1, volume));
    this.applyVolumes();
    this.saveSettings();
  }

  setMusicSynthType(type: 'opl2' | 'timidity' | 'native'): void {
    this.settings.musicSynthType = type;
    this.saveSettings();
    console.log(`[AudioManager] Music synthesis type set to: ${type}`);
  }

  setEnabled(enabled: boolean): void {
    this.settings.enabled = enabled;
    if (!enabled) {
      this.mute();
    } else {
      this.applyVolumes();
    }
    this.saveSettings();
  }

  private applyVolumes(): void {
    if (!this.masterGain || !this.musicGain || !this.sfxGain) return;

    if (this.settings.enabled) {
      this.masterGain.gain.value = this.settings.masterVolume;
      this.musicGain.gain.value = this.settings.musicVolume;
      this.sfxGain.gain.value = this.settings.sfxVolume;
    } else {
      this.masterGain.gain.value = 0;
    }
  }

  private mute(): void {
    if (this.masterGain) {
      this.masterGain.gain.value = 0;
    }
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  loadSettings(): void {
    try {
      const saved = localStorage.getItem('dwasm-audio-settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.settings = { ...this.settings, ...parsed };
        this.applyVolumes();
        console.log('[AudioManager] Settings loaded from localStorage');
      }
    } catch (error) {
      console.error('[AudioManager] Failed to load settings:', error);
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem('dwasm-audio-settings', JSON.stringify(this.settings));
    } catch (error) {
      console.error('[AudioManager] Failed to save settings:', error);
    }
  }

  getMusicGainNode(): GainNode | null {
    return this.musicGain;
  }

  getSFXGainNode(): GainNode | null {
    return this.sfxGain;
  }

  getAudioContext(): AudioContext | null {
    return this.audioContext;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  // Generate command-line arguments for Dwasm engine
  getEngineArguments(): string[] {
    const args: string[] = [];

    // Set music synthesis type
    if (this.settings.musicSynthType === 'opl2') {
      args.push('-musicsynthesis', 'opl2');
    } else if (this.settings.musicSynthType === 'timidity') {
      args.push('-musicsynthesis', 'timidity');
    }

    // Set volumes (0-15 scale for DOOM)
    const musicVol = Math.round(this.settings.musicVolume * 15);
    const sfxVol = Math.round(this.settings.sfxVolume * 15);
    
    args.push('-musicvolume', musicVol.toString());
    args.push('-sfxvolume', sfxVol.toString());

    // Disable sound if not enabled
    if (!this.settings.enabled) {
      args.push('-nosound');
    }

    return args;
  }

  async cleanup(): Promise<void> {
    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.initialized = false;
    console.log('[AudioManager] Cleaned up');
  }
}

// Singleton instance
let audioManagerInstance: AudioManager | null = null;

export function getAudioManager(): AudioManager {
  if (!audioManagerInstance) {
    audioManagerInstance = new AudioManager();
  }
  return audioManagerInstance;
}

export function resetAudioManager(): void {
  if (audioManagerInstance) {
    audioManagerInstance.cleanup();
    audioManagerInstance = null;
  }
}

// Helper to detect if audio user gesture is needed
export function needsUserGesture(): boolean {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const needsGesture = ctx.state === 'suspended';
  ctx.close();
  return needsGesture;
}
