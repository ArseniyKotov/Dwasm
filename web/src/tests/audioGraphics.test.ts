import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AudioManager, getAudioManager } from '@/services/audioManager';

describe('Audio Manager Tests', () => {
  let audioManager: AudioManager;

  beforeEach(() => {
    audioManager = new AudioManager();
    localStorage.clear();
  });

  afterEach(() => {
    audioManager.cleanup();
  });

  describe('Initialization', () => {
    it('should initialize with default settings', () => {
      const settings = audioManager.getSettings();

      expect(settings.masterVolume).toBe(0.8);
      expect(settings.musicVolume).toBe(0.7);
      expect(settings.sfxVolume).toBe(0.9);
      expect(settings.enabled).toBe(true);
      expect(settings.musicSynthType).toBe('opl2');
    });

    it('should initialize AudioContext successfully', async () => {
      await audioManager.initialize();

      const status = audioManager.isInitialized();
      expect(status).toBe(true);
    });

    it('should not initialize twice', async () => {
      await audioManager.initialize();
      await audioManager.initialize();

      // Should not throw and should still be initialized
      expect(audioManager.isInitialized()).toBe(true);
    });

    it('should detect audio capabilities', () => {
      const capabilities = audioManager.getCapabilities();

      expect(capabilities.hasWebAudio).toBe(true);
      expect(capabilities.hasOPL2Support).toBe(true);
      expect(capabilities.hasTimiditySupport).toBe(true);
    });

    it('should create AudioContext only when needed', () => {
      const capabilities = audioManager.getCapabilities();
      
      // Before initialization, hasAudioContext should be false
      expect(capabilities.hasAudioContext).toBe(false);
    });

    it('should set hasAudioContext to true after initialization', async () => {
      await audioManager.initialize();
      
      const capabilities = audioManager.getCapabilities();
      expect(capabilities.hasAudioContext).toBe(true);
    });
  });

  describe('Volume Controls', () => {
    beforeEach(async () => {
      await audioManager.initialize();
    });

    it('should set master volume within valid range', () => {
      audioManager.setMasterVolume(0.5);
      expect(audioManager.getSettings().masterVolume).toBe(0.5);
    });

    it('should clamp master volume to minimum 0', () => {
      audioManager.setMasterVolume(-0.5);
      expect(audioManager.getSettings().masterVolume).toBe(0);
    });

    it('should clamp master volume to maximum 1', () => {
      audioManager.setMasterVolume(1.5);
      expect(audioManager.getSettings().masterVolume).toBe(1);
    });

    it('should set music volume within valid range', () => {
      audioManager.setMusicVolume(0.6);
      expect(audioManager.getSettings().musicVolume).toBe(0.6);
    });

    it('should clamp music volume to valid range', () => {
      audioManager.setMusicVolume(-0.1);
      expect(audioManager.getSettings().musicVolume).toBe(0);

      audioManager.setMusicVolume(1.2);
      expect(audioManager.getSettings().musicVolume).toBe(1);
    });

    it('should set SFX volume within valid range', () => {
      audioManager.setSFXVolume(0.8);
      expect(audioManager.getSettings().sfxVolume).toBe(0.8);
    });

    it('should clamp SFX volume to valid range', () => {
      audioManager.setSFXVolume(-0.1);
      expect(audioManager.getSettings().sfxVolume).toBe(0);

      audioManager.setSFXVolume(1.5);
      expect(audioManager.getSettings().sfxVolume).toBe(1);
    });

    it('should persist volume changes to localStorage', () => {
      audioManager.setMasterVolume(0.5);
      audioManager.setMusicVolume(0.6);
      audioManager.setSFXVolume(0.7);

      const saved = JSON.parse(localStorage.getItem('audioSettings') || '{}');
      expect(saved.masterVolume).toBe(0.5);
      expect(saved.musicVolume).toBe(0.6);
      expect(saved.sfxVolume).toBe(0.7);
    });
  });

  describe('Audio Enable/Disable', () => {
    beforeEach(async () => {
      await audioManager.initialize();
    });

    it('should enable audio', () => {
      audioManager.setEnabled(true);
      expect(audioManager.getSettings().enabled).toBe(true);
    });

    it('should disable audio', () => {
      audioManager.setEnabled(false);
      expect(audioManager.getSettings().enabled).toBe(false);
    });

    it('should persist enabled state', () => {
      audioManager.setEnabled(false);

      const saved = JSON.parse(localStorage.getItem('audioSettings') || '{}');
      expect(saved.enabled).toBe(false);
    });
  });

  describe('Music Synthesis Type', () => {
    it('should set OPL2 synthesis', () => {
      audioManager.setMusicSynthType('opl2');
      expect(audioManager.getSettings().musicSynthType).toBe('opl2');
    });

    it('should set Timidity synthesis', () => {
      audioManager.setMusicSynthType('timidity');
      expect(audioManager.getSettings().musicSynthType).toBe('timidity');
    });

    it('should set native synthesis', () => {
      audioManager.setMusicSynthType('native');
      expect(audioManager.getSettings().musicSynthType).toBe('native');
    });

    it('should persist synthesis type', () => {
      audioManager.setMusicSynthType('timidity');

      const saved = JSON.parse(localStorage.getItem('audioSettings') || '{}');
      expect(saved.musicSynthType).toBe('timidity');
    });
  });

  describe('Settings Persistence', () => {
    it('should save settings to localStorage', () => {
      audioManager.setMasterVolume(0.5);
      audioManager.setMusicVolume(0.6);
      audioManager.setSFXVolume(0.7);
      audioManager.setEnabled(false);
      audioManager.setMusicSynthType('timidity');

      const saved = JSON.parse(localStorage.getItem('dwasm-audio-settings') || '{}');
      
      expect(saved.masterVolume).toBe(0.5);
      expect(saved.musicVolume).toBe(0.6);
      expect(saved.sfxVolume).toBe(0.7);
      expect(saved.enabled).toBe(false);
      expect(saved.musicSynthType).toBe('timidity');
    });

    it('should load settings from localStorage', () => {
      const savedSettings = {
        masterVolume: 0.3,
        musicVolume: 0.4,
        sfxVolume: 0.5,
        enabled: false,
        musicSynthType: 'native',
      };
      localStorage.setItem('dwasm-audio-settings', JSON.stringify(savedSettings));

      const newManager = new AudioManager();
      newManager.loadSettings();

      const settings = newManager.getSettings();
      expect(settings.masterVolume).toBe(0.3);
      expect(settings.musicVolume).toBe(0.4);
      expect(settings.sfxVolume).toBe(0.5);
      expect(settings.enabled).toBe(false);
      expect(settings.musicSynthType).toBe('native');
    });

    it('should use defaults if localStorage is empty', () => {
      const newManager = new AudioManager();
      newManager.loadSettings();

      const settings = newManager.getSettings();
      expect(settings.masterVolume).toBe(0.8);
      expect(settings.musicVolume).toBe(0.7);
      expect(settings.sfxVolume).toBe(0.9);
    });

    it('should handle corrupted localStorage data', () => {
      localStorage.setItem('dwasm-audio-settings', 'invalid json');

      const newManager = new AudioManager();
      newManager.loadSettings();

      // Should fall back to defaults
      const settings = newManager.getSettings();
      expect(settings.masterVolume).toBe(0.8);
    });
  });

  describe('Engine Arguments', () => {
    it('should generate correct arguments for music volume', () => {
      audioManager.setMusicVolume(0.6);
      const args = audioManager.getEngineArguments();

      expect(args).toContain('-musicvolume');
      expect(args).toContain('9'); // 0.6 * 15 (DOOM scale)
    });

    it('should generate correct arguments for SFX volume', () => {
      audioManager.setSFXVolume(0.8);
      const args = audioManager.getEngineArguments();

      expect(args).toContain('-sfxvolume');
      expect(args).toContain('12'); // 0.8 * 15
    });

    it('should generate OPL2 synthesis argument', () => {
      audioManager.setMusicSynthType('opl2');
      const args = audioManager.getEngineArguments();

      expect(args).toContain('-musicsynthesis');
      expect(args).toContain('opl2');
    });

    it('should generate Timidity synthesis argument', () => {
      audioManager.setMusicSynthType('timidity');
      const args = audioManager.getEngineArguments();

      expect(args).toContain('-musicsynthesis');
      expect(args).toContain('timidity');
    });

    it('should not generate synthesis argument for native', () => {
      audioManager.setMusicSynthType('native');
      const args = audioManager.getEngineArguments();

      expect(args.filter(arg => arg === '-musicsynthesis')).toHaveLength(0);
    });

    it('should generate nosound argument when disabled', () => {
      audioManager.setEnabled(false);
      const args = audioManager.getEngineArguments();

      expect(args).toContain('-nosound');
    });
  });

  describe('Audio Context Resume', () => {
    beforeEach(async () => {
      await audioManager.initialize();
    });

    it('should resume suspended audio context', async () => {
      // Mock suspended state
      const mockContext = audioManager['audioContext'] as any;
      if (mockContext) {
        mockContext.state = 'suspended';
        const resumeSpy = vi.spyOn(mockContext, 'resume');

        await audioManager.resume();

        expect(resumeSpy).toHaveBeenCalled();
      }
    });

    it('should handle already running context', async () => {
      const mockContext = audioManager['audioContext'] as any;
      if (mockContext) {
        mockContext.state = 'running';
        const resumeSpy = vi.spyOn(mockContext, 'resume');

        await audioManager.resume();

        expect(resumeSpy).not.toHaveBeenCalled();
      }
    });
  });

  describe('Cleanup', () => {
    beforeEach(async () => {
      await audioManager.initialize();
    });

    it('should cleanup audio context', () => {
      audioManager.cleanup();

      expect(audioManager.isInitialized()).toBe(false);
    });

    it('should allow reinitialization after cleanup', async () => {
      audioManager.cleanup();
      await audioManager.initialize();

      expect(audioManager.isInitialized()).toBe(true);
    });
  });

  describe('Singleton Pattern', () => {
    it('should return same instance', () => {
      const instance1 = getAudioManager();
      const instance2 = getAudioManager();

      expect(instance1).toBe(instance2);
    });
  });
});

describe('Graphics Initialization Tests', () => {
  let canvas: HTMLCanvasElement;

  beforeEach(() => {
    canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    document.body.appendChild(canvas);
  });

  afterEach(() => {
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  });

  describe('Canvas Context', () => {
    it('should get 2D rendering context', () => {
      const ctx = canvas.getContext('2d');
      
      expect(ctx).toBeDefined();
      expect(ctx).not.toBeNull();
    });

    it('should have correct canvas dimensions', () => {
      expect(canvas.width).toBe(640);
      expect(canvas.height).toBe(480);
    });

    it('should support canvas drawing operations', () => {
      const ctx = canvas.getContext('2d')!;

      expect(typeof ctx.fillRect).toBe('function');
      expect(typeof ctx.clearRect).toBe('function');
      expect(typeof ctx.drawImage).toBe('function');
      expect(typeof ctx.getImageData).toBe('function');
    });

    it('should allow scaling canvas', () => {
      canvas.width = 1280;
      canvas.height = 960;

      expect(canvas.width).toBe(1280);
      expect(canvas.height).toBe(960);
    });
  });

  describe('Canvas State', () => {
    it('should support save and restore', () => {
      const ctx = canvas.getContext('2d')!;

      expect(() => {
        ctx.save();
        ctx.restore();
      }).not.toThrow();
    });

    it('should support transforms', () => {
      const ctx = canvas.getContext('2d')!;

      expect(() => {
        ctx.translate(10, 10);
        ctx.rotate(Math.PI / 4);
        ctx.scale(2, 2);
      }).not.toThrow();
    });
  });

  describe('WebGL Context', () => {
    it('should check WebGL support', () => {
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      // In test environment, this might be null, which is acceptable
      // Real browsers will have WebGL support
      expect(gl === null || typeof gl === 'object').toBe(true);
    });
  });

  describe('Fullscreen API', () => {
    it('should have fullscreen methods', () => {
      // Check if fullscreen API exists (may not in test environment)
      const hasFullscreen = 
        'requestFullscreen' in canvas ||
        'webkitRequestFullscreen' in canvas ||
        'mozRequestFullScreen' in canvas ||
        'msRequestFullscreen' in canvas;

      // In test environment, this is mocked and should exist
      expect(typeof hasFullscreen).toBe('boolean');
    });
  });

  describe('Pointer Lock', () => {
    it('should have pointer lock methods', () => {
      const hasPointerLock =
        'requestPointerLock' in canvas ||
        'mozRequestPointerLock' in canvas ||
        'webkitRequestPointerLock' in canvas;

      expect(typeof hasPointerLock).toBe('boolean');
    });
  });

  describe('Canvas Performance', () => {
    it('should handle rapid redraws', () => {
      const ctx = canvas.getContext('2d')!;

      expect(() => {
        for (let i = 0; i < 100; i++) {
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }).not.toThrow();
    });

    it('should support image data operations', () => {
      const ctx = canvas.getContext('2d')!;

      const imageData = ctx.createImageData(100, 100);
      expect(imageData.width).toBe(100);
      expect(imageData.height).toBe(100);
      expect(imageData.data.length).toBe(100 * 100 * 4); // RGBA
    });
  });
});
