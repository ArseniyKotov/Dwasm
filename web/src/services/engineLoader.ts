import type { EngineLoadOptions, EngineStatus, EngineModule } from '@/types';

const DEFAULT_LOAD_TIMEOUT = 30000; // 30 seconds

export class DwasmEngine {
  private module: EngineModule | null = null;
  private status: EngineStatus = {
    loaded: false,
    initialized: false,
    running: false,
    error: null,
  };
  private canvas: HTMLCanvasElement | null = null;
  private loadTimeout: number | null = null;
  private statusCallbacks: Array<(status: EngineStatus) => void> = [];

  constructor() {}

  public getStatus(): EngineStatus {
    return { ...this.status };
  }

  public onStatusChange(callback: (status: EngineStatus) => void): () => void {
    this.statusCallbacks.push(callback);
    return () => {
      const index = this.statusCallbacks.indexOf(callback);
      if (index > -1) {
        this.statusCallbacks.splice(index, 1);
      }
    };
  }

  private updateStatus(updates: Partial<EngineStatus>): void {
    this.status = { ...this.status, ...updates };
    this.statusCallbacks.forEach(cb => cb(this.status));
  }

  public async loadEngine(
    options: EngineLoadOptions,
    canvas: HTMLCanvasElement,
    args: string[] = []
  ): Promise<void> {
    if (this.status.loaded) {
      throw new Error('Engine already loaded');
    }

    this.canvas = canvas;
    this.updateStatus({ error: null });

    try {
      // Set up load timeout
      const timeoutPromise = new Promise<never>((_, reject) => {
        this.loadTimeout = window.setTimeout(() => {
          reject(new Error('Engine load timeout'));
        }, DEFAULT_LOAD_TIMEOUT);
      });

      // Load the engine
      const loadPromise = this._loadEngineInternal(options, canvas, args);

      await Promise.race([loadPromise, timeoutPromise]);

      if (this.loadTimeout) {
        clearTimeout(this.loadTimeout);
        this.loadTimeout = null;
      }

      this.updateStatus({ loaded: true, initialized: true });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error loading engine';
      this.updateStatus({ error: errorMessage });
      throw error;
    }
  }

  private async _loadEngineInternal(
    options: EngineLoadOptions,
    canvas: HTMLCanvasElement,
    args: string[]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      // Create the Module object for Emscripten
      const Module: EngineModule = {
        canvas,
        arguments: args,
        print: (text: string) => {
          console.log('[DWASM]', text);
        },
        printErr: (text: string) => {
          console.error('[DWASM ERROR]', text);
        },
        setStatus: (text: string) => {
          console.log('[DWASM STATUS]', text);
        },
        onRuntimeInitialized: () => {
          console.log('[DWASM] Runtime initialized');
          this.updateStatus({ running: true });
          resolve();
        },
        preRun: [],
        postRun: [],
      };

      this.module = Module;

      // Expose Module globally for Emscripten
      (window as any).Module = Module;

      // Load the JavaScript glue code
      const script = document.createElement('script');
      script.src = options.jsPath;
      script.async = true;
      
      script.onerror = () => {
        reject(new Error(`Failed to load engine script: ${options.jsPath}`));
      };

      // The script will automatically initialize when loaded
      document.body.appendChild(script);
    });
  }

  public async loadWADFiles(files: Array<{ name: string; data: ArrayBuffer }>): Promise<void> {
    if (!this.module || !this.module.FS) {
      throw new Error('Engine not initialized or filesystem not available');
    }

    try {
      for (const file of files) {
        const data = new Uint8Array(file.data);
        this.module.FS.writeFile(`/${file.name}`, data);
        console.log(`[DWASM] Loaded WAD file: ${file.name} (${data.length} bytes)`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load WAD files';
      this.updateStatus({ error: errorMessage });
      throw error;
    }
  }

  public async loadSaveFile(slot: number, data: ArrayBuffer): Promise<void> {
    if (!this.module || !this.module.FS) {
      throw new Error('Engine not initialized or filesystem not available');
    }

    try {
      const filename = `doomsav${slot}.dsg`;
      const saveData = new Uint8Array(data);
      this.module.FS.writeFile(`/${filename}`, saveData);
      console.log(`[DWASM] Loaded save file to slot ${slot}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load save file';
      this.updateStatus({ error: errorMessage });
      throw error;
    }
  }

  public async readSaveFile(slot: number): Promise<ArrayBuffer | null> {
    if (!this.module || !this.module.FS) {
      throw new Error('Engine not initialized or filesystem not available');
    }

    try {
      const filename = `doomsav${slot}.dsg`;
      const data = this.module.FS.readFile(`/${filename}`) as Uint8Array;
      return data.buffer;
    } catch (error) {
      // Save file doesn't exist or can't be read
      console.warn(`[DWASM] Could not read save file from slot ${slot}`);
      return null;
    }
  }

  public showConsole(): void {
    if (this.module && this.module.showConsole) {
      this.module.showConsole();
    }
  }

  public hideConsole(): void {
    if (this.module && this.module.hideConsole) {
      this.module.hideConsole();
    }
  }

  public getCanvas(): HTMLCanvasElement | null {
    return this.canvas;
  }

  public cleanup(): void {
    if (this.loadTimeout) {
      clearTimeout(this.loadTimeout);
      this.loadTimeout = null;
    }

    this.module = null;
    this.canvas = null;
    this.statusCallbacks = [];
    this.updateStatus({
      loaded: false,
      initialized: false,
      running: false,
      error: null,
    });
  }
}

// Singleton instance
let engineInstance: DwasmEngine | null = null;

export function getEngineInstance(): DwasmEngine {
  if (!engineInstance) {
    engineInstance = new DwasmEngine();
  }
  return engineInstance;
}

export function resetEngineInstance(): void {
  if (engineInstance) {
    engineInstance.cleanup();
    engineInstance = null;
  }
}
