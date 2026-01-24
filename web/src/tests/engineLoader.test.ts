import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DwasmEngine, getEngineInstance, resetEngineInstance } from '@/services/engineLoader';
import type { EngineLoadOptions } from '@/types';

describe('WebAssembly Engine Loader Integration Tests', () => {
  let engine: DwasmEngine;
  let canvas: HTMLCanvasElement;

  beforeEach(() => {
    engine = new DwasmEngine();
    canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    document.body.appendChild(canvas);

    // Clear any existing Module global
    delete (window as any).Module;
  });

  afterEach(() => {
    engine.cleanup();
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    delete (window as any).Module;
    resetEngineInstance();
  });

  describe('Engine Initialization', () => {
    it('should initialize with correct default status', () => {
      const status = engine.getStatus();

      expect(status.loaded).toBe(false);
      expect(status.initialized).toBe(false);
      expect(status.running).toBe(false);
      expect(status.error).toBeNull();
    });

    it('should register status change callback', () => {
      const callback = vi.fn();
      const unsubscribe = engine.onStatusChange(callback);

      expect(typeof unsubscribe).toBe('function');
    });

    it('should call status change callbacks when status updates', async () => {
      const callback = vi.fn();
      engine.onStatusChange(callback);

      // Trigger a status update by attempting to load
      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      // This will fail but should trigger callbacks
      try {
        await engine.loadEngine(options, canvas);
      } catch (error) {
        // Expected to fail
      }

      expect(callback).toHaveBeenCalled();
    });

    it('should allow unsubscribing from status changes', () => {
      const callback = vi.fn();
      const unsubscribe = engine.onStatusChange(callback);

      unsubscribe();

      // Try to trigger status change (will fail but that's ok)
      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      engine.loadEngine(options, canvas).catch(() => {});

      // Callback should not be called after unsubscribe
      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('Engine Loading', () => {
    it('should throw error if engine already loaded', async () => {
      // Mock successful load
      const mockScript = document.createElement('script');
      vi.spyOn(document, 'createElement').mockReturnValue(mockScript);

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      // First load attempt
      const loadPromise = engine.loadEngine(options, canvas);

      // Immediately trigger the Module initialization
      setTimeout(() => {
        if ((window as any).Module?.onRuntimeInitialized) {
          (window as any).Module.onRuntimeInitialized();
        }
      }, 10);

      await loadPromise.catch(() => {}); // May fail but that's ok

      // Second load attempt should throw
      await expect(engine.loadEngine(options, canvas)).rejects.toThrow('Engine already loaded');
    });

    it('should create Module object with correct properties', () => {
      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      engine.loadEngine(options, canvas, ['--arg1', '--arg2']).catch(() => {});

      const module = (window as any).Module;

      expect(module).toBeDefined();
      expect(module.canvas).toBe(canvas);
      expect(module.arguments).toEqual(['--arg1', '--arg2']);
      expect(typeof module.print).toBe('function');
      expect(typeof module.printErr).toBe('function');
      expect(typeof module.setStatus).toBe('function');
      expect(typeof module.onRuntimeInitialized).toBe('function');
    });

    it('should handle load timeout', async () => {
      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      // Don't trigger onRuntimeInitialized, let it timeout
      const loadPromise = engine.loadEngine(options, canvas);

      await expect(loadPromise).rejects.toThrow('Engine load timeout');

      const status = engine.getStatus();
      expect(status.error).toContain('timeout');
    });

    it('should handle script load error', async () => {
      const mockScript = document.createElement('script');
      vi.spyOn(document, 'createElement').mockReturnValue(mockScript);
      vi.spyOn(document.body, 'appendChild').mockImplementation((node) => {
        // Trigger error event
        setTimeout(() => {
          if (mockScript.onerror) {
            mockScript.onerror(new Event('error'));
          }
        }, 10);
        return node;
      });

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      await expect(engine.loadEngine(options, canvas)).rejects.toThrow('Failed to load engine script');
    });

    it('should set status to loaded and initialized on success', async () => {
      const mockScript = document.createElement('script');
      vi.spyOn(document, 'createElement').mockReturnValue(mockScript);

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      const loadPromise = engine.loadEngine(options, canvas);

      // Simulate successful load
      setTimeout(() => {
        if ((window as any).Module?.onRuntimeInitialized) {
          (window as any).Module.onRuntimeInitialized();
        }
      }, 10);

      await loadPromise;

      const status = engine.getStatus();
      expect(status.loaded).toBe(true);
      expect(status.initialized).toBe(true);
      expect(status.running).toBe(true);
      expect(status.error).toBeNull();
    });

    it('should pass arguments to Module', async () => {
      const mockScript = document.createElement('script');
      vi.spyOn(document, 'createElement').mockReturnValue(mockScript);

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      const args = ['-iwad', 'doom2.wad', '-skill', '3'];
      const loadPromise = engine.loadEngine(options, canvas, args);

      // Trigger success
      setTimeout(() => {
        if ((window as any).Module?.onRuntimeInitialized) {
          (window as any).Module.onRuntimeInitialized();
        }
      }, 10);

      await loadPromise;

      expect((window as any).Module.arguments).toEqual(args);
    });
  });

  describe('WAD File Loading', () => {
    beforeEach(() => {
      // Mock the filesystem
      (window as any).Module = {
        FS: {
          writeFile: vi.fn(),
          readFile: vi.fn(),
          unlink: vi.fn(),
        },
      };
    });

    it('should throw error if engine not initialized', async () => {
      const engine = new DwasmEngine();
      const wadFiles = [
        { name: 'doom2.wad', data: new ArrayBuffer(1000) },
      ];

      await expect(engine.loadWADFiles(wadFiles)).rejects.toThrow(
        'Engine not initialized or filesystem not available'
      );
    });

    it('should write WAD files to filesystem', async () => {
      const mockFS = (window as any).Module.FS;
      const wadFiles = [
        { name: 'doom2.wad', data: new ArrayBuffer(1000) },
        { name: 'plutonia.wad', data: new ArrayBuffer(2000) },
      ];

      await engine.loadWADFiles(wadFiles);

      expect(mockFS.writeFile).toHaveBeenCalledTimes(2);
      expect(mockFS.writeFile).toHaveBeenCalledWith(
        '/doom2.wad',
        expect.any(Uint8Array)
      );
      expect(mockFS.writeFile).toHaveBeenCalledWith(
        '/plutonia.wad',
        expect.any(Uint8Array)
      );
    });

    it('should handle filesystem errors', async () => {
      const mockFS = (window as any).Module.FS;
      mockFS.writeFile.mockImplementation(() => {
        throw new Error('Filesystem error');
      });

      const wadFiles = [{ name: 'doom2.wad', data: new ArrayBuffer(1000) }];

      await expect(engine.loadWADFiles(wadFiles)).rejects.toThrow();

      const status = engine.getStatus();
      expect(status.error).toBeTruthy();
    });

    it('should convert ArrayBuffer to Uint8Array correctly', async () => {
      const mockFS = (window as any).Module.FS;
      const testData = new Uint8Array([1, 2, 3, 4, 5]);
      const wadFiles = [{ name: 'test.wad', data: testData.buffer }];

      await engine.loadWADFiles(wadFiles);

      const writeCall = mockFS.writeFile.mock.calls[0];
      const writtenData = writeCall[1] as Uint8Array;

      expect(writtenData).toBeInstanceOf(Uint8Array);
      expect(writtenData.length).toBe(testData.length);
      expect(Array.from(writtenData)).toEqual(Array.from(testData));
    });
  });

  describe('Save File Operations', () => {
    beforeEach(() => {
      (window as any).Module = {
        FS: {
          writeFile: vi.fn(),
          readFile: vi.fn(),
          unlink: vi.fn(),
        },
      };
    });

    it('should throw error if engine not initialized', async () => {
      const engine = new DwasmEngine();

      await expect(engine.loadSaveFile(0, new ArrayBuffer(100))).rejects.toThrow(
        'Engine not initialized or filesystem not available'
      );
    });

    it('should write save file with correct filename', async () => {
      const mockFS = (window as any).Module.FS;
      const saveData = new ArrayBuffer(1000);

      await engine.loadSaveFile(3, saveData);

      expect(mockFS.writeFile).toHaveBeenCalledWith(
        '/doomsav3.dsg',
        expect.any(Uint8Array)
      );
    });

    it('should read save file from filesystem', async () => {
      const mockFS = (window as any).Module.FS;
      const mockSaveData = new Uint8Array([1, 2, 3, 4, 5]);
      mockFS.readFile.mockReturnValue(mockSaveData);

      const result = await engine.readSaveFile(2);

      expect(mockFS.readFile).toHaveBeenCalledWith('/doomsav2.dsg');
      expect(result).toBeInstanceOf(ArrayBuffer);
      expect(result?.byteLength).toBe(mockSaveData.length);
    });

    it('should return null if save file does not exist', async () => {
      const mockFS = (window as any).Module.FS;
      mockFS.readFile.mockImplementation(() => {
        throw new Error('File not found');
      });

      const result = await engine.readSaveFile(5);

      expect(result).toBeNull();
    });

    it('should handle all 8 save slots', async () => {
      const mockFS = (window as any).Module.FS;

      for (let slot = 0; slot < 8; slot++) {
        await engine.loadSaveFile(slot, new ArrayBuffer(100));
        expect(mockFS.writeFile).toHaveBeenCalledWith(
          `/doomsav${slot}.dsg`,
          expect.any(Uint8Array)
        );
      }
    });
  });

  describe('Console Operations', () => {
    it('should call showConsole if available', () => {
      (window as any).Module = {
        showConsole: vi.fn(),
      };

      engine.showConsole();

      expect((window as any).Module.showConsole).toHaveBeenCalled();
    });

    it('should call hideConsole if available', () => {
      (window as any).Module = {
        hideConsole: vi.fn(),
      };

      engine.hideConsole();

      expect((window as any).Module.hideConsole).toHaveBeenCalled();
    });

    it('should not throw if console functions not available', () => {
      (window as any).Module = {};

      expect(() => engine.showConsole()).not.toThrow();
      expect(() => engine.hideConsole()).not.toThrow();
    });
  });

  describe('Canvas Management', () => {
    it('should return canvas reference', async () => {
      const mockScript = document.createElement('script');
      vi.spyOn(document, 'createElement').mockReturnValue(mockScript);

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      const loadPromise = engine.loadEngine(options, canvas);

      setTimeout(() => {
        if ((window as any).Module?.onRuntimeInitialized) {
          (window as any).Module.onRuntimeInitialized();
        }
      }, 10);

      await loadPromise;

      const returnedCanvas = engine.getCanvas();
      expect(returnedCanvas).toBe(canvas);
    });

    it('should return null before loading', () => {
      const returnedCanvas = engine.getCanvas();
      expect(returnedCanvas).toBeNull();
    });
  });

  describe('Cleanup', () => {
    it('should reset all state', () => {
      engine.cleanup();

      const status = engine.getStatus();
      expect(status.loaded).toBe(false);
      expect(status.initialized).toBe(false);
      expect(status.running).toBe(false);
      expect(status.error).toBeNull();

      expect(engine.getCanvas()).toBeNull();
    });

    it('should clear timeout if cleaning up during load', async () => {
      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      // Start loading but don't complete
      engine.loadEngine(options, canvas).catch(() => {});

      // Cleanup should clear the timeout
      engine.cleanup();

      // Wait to ensure no timeout fires
      await new Promise(resolve => setTimeout(resolve, 100));

      const status = engine.getStatus();
      expect(status.loaded).toBe(false);
    });

    it('should remove all status callbacks', () => {
      const callback = vi.fn();
      engine.onStatusChange(callback);

      engine.cleanup();

      // Attempt to trigger callback (won't work but shouldn't error)
      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      engine.loadEngine(options, canvas).catch(() => {});

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('Singleton Pattern', () => {
    it('should return same instance', () => {
      const instance1 = getEngineInstance();
      const instance2 = getEngineInstance();

      expect(instance1).toBe(instance2);
    });

    it('should reset singleton instance', () => {
      const instance1 = getEngineInstance();
      resetEngineInstance();
      const instance2 = getEngineInstance();

      expect(instance1).not.toBe(instance2);
    });

    it('should cleanup on reset', () => {
      const instance = getEngineInstance();
      const cleanupSpy = vi.spyOn(instance, 'cleanup');

      resetEngineInstance();

      expect(cleanupSpy).toHaveBeenCalled();
    });
  });

  describe('Module Callbacks', () => {
    it('should log with print callback', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      engine.loadEngine(options, canvas).catch(() => {});

      const module = (window as any).Module;
      module.print('Test message');

      expect(consoleSpy).toHaveBeenCalledWith('[DWASM]', 'Test message');

      consoleSpy.mockRestore();
    });

    it('should log errors with printErr callback', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      engine.loadEngine(options, canvas).catch(() => {});

      const module = (window as any).Module;
      module.printErr('Error message');

      expect(consoleSpy).toHaveBeenCalledWith('[DWASM ERROR]', 'Error message');

      consoleSpy.mockRestore();
    });

    it('should log status with setStatus callback', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const options: EngineLoadOptions = {
        wasmPath: '/prboom.wasm',
        jsPath: '/prboom.js',
      };

      engine.loadEngine(options, canvas).catch(() => {});

      const module = (window as any).Module;
      module.setStatus('Loading...');

      expect(consoleSpy).toHaveBeenCalledWith('[DWASM STATUS]', 'Loading...');

      consoleSpy.mockRestore();
    });
  });
});
