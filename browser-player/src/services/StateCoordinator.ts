import { GameState, GameMetadata, EmscriptenModule, LoadingProgress } from '../types';
import { AssetManager } from './AssetManager';
import { ErrorManager } from './ErrorManager';
import { PerformanceMonitor } from './PerformanceMonitor';

/**
 * StateCoordinator - Manages application state machine and game lifecycle
 */
export class StateCoordinator {
  private state: GameState = GameState.LANDING;
  private currentGame: GameMetadata | null = null;
  private assetManager: AssetManager;
  private errorManager: ErrorManager;
  private performanceMonitor: PerformanceMonitor;
  private stateCallback?: (state: GameState) => void;
  private canvas: HTMLCanvasElement | null = null;
  private engineLoaded = false;
  private pointerLockEnabled = false;

  constructor() {
    this.assetManager = new AssetManager();
    this.errorManager = new ErrorManager();
    this.performanceMonitor = new PerformanceMonitor();
  }

  /**
   * Initialize the coordinator
   */
  async initialize(): Promise<void> {
    // Check browser compatibility
    const compatError = this.errorManager.checkBrowserCompatibility();
    if (compatError) {
      this.setState(GameState.ERROR);
      this.errorManager.handleError(compatError);
      throw compatError;
    }

    // Initialize asset manager
    await this.assetManager.initialize();

    // Set up pointer lock handlers
    this.setupPointerLockHandlers();

    // Set up page visibility handler for audio muting
    this.setupVisibilityHandler();
  }

  /**
   * Get asset manager
   */
  getAssetManager(): AssetManager {
    return this.assetManager;
  }

  /**
   * Get error manager
   */
  getErrorManager(): ErrorManager {
    return this.errorManager;
  }

  /**
   * Get performance monitor
   */
  getPerformanceMonitor(): PerformanceMonitor {
    return this.performanceMonitor;
  }

  /**
   * Set state change callback
   */
  onStateChange(callback: (state: GameState) => void): void {
    this.stateCallback = callback;
  }

  /**
   * Get current state
   */
  getState(): GameState {
    return this.state;
  }

  /**
   * Set state
   */
  private setState(newState: GameState): void {
    if (this.state !== newState) {
      console.log(`State transition: ${this.state} -> ${newState}`);
      this.state = newState;
      
      if (this.stateCallback) {
        this.stateCallback(newState);
      }
    }
  }

  /**
   * Start loading and launching a game
   */
  async startGame(game: GameMetadata, canvas: HTMLCanvasElement): Promise<void> {
    try {
      this.setState(GameState.LOADING);
      this.currentGame = game;
      this.canvas = canvas;

      // Load IWAD file
      this.performanceMonitor.startPhase('download');
      const iwadData = await this.assetManager.loadIWAD(
        game.iwadUrl,
        game.iwadFilename,
        game.checksum,
        game.size
      );
      this.performanceMonitor.endPhase('download');

      // Initialize Dwasm engine
      this.performanceMonitor.startPhase('initialization');
      await this.initializeEngine(canvas, game.iwadFilename, iwadData);
      this.performanceMonitor.endPhase('initialization');

      this.setState(GameState.PLAYING);
      this.performanceMonitor.start();

    } catch (error) {
      this.setState(GameState.ERROR);
      this.errorManager.handleError(error, 'game_start');
      throw error;
    }
  }

  /**
   * Initialize Dwasm engine
   */
  private async initializeEngine(canvas: HTMLCanvasElement, iwadFilename: string, iwadData: ArrayBuffer): Promise<void> {
    return new Promise((resolve, reject) => {
      // Configure Emscripten Module
      const Module: EmscriptenModule = {
        canvas: canvas,
        
        print: (text: string) => {
          console.log('[Dwasm]', text);
        },
        
        printErr: (text: string) => {
          console.error('[Dwasm Error]', text);
        },
        
        setStatus: (text: string) => {
          console.log('[Dwasm Status]', text);
        },

        hideConsole: () => {
          canvas.style.display = 'block';
          canvas.focus();
        },

        showConsole: () => {
          // Not used in browser player
        },

        captureMouse: () => {
          this.requestPointerLock();
        },

        onRuntimeInitialized: () => {
          try {
            // Mount IWAD file to virtual filesystem
            if (Module.FS) {
              const uint8Data = new Uint8Array(iwadData);
              Module.FS.writeFile(`/${iwadFilename}`, uint8Data);
              console.log(`Mounted ${iwadFilename} to virtual filesystem`);
            }

            this.engineLoaded = true;
            resolve();
          } catch (error) {
            reject(error);
          }
        },

        arguments: ['-iwad', iwadFilename]
      };

      // Attach Module to window
      window.Module = Module;

      // Load Dwasm engine script
      // Note: In production, this would load the actual Dwasm build
      // For now, we're setting up the interface
      this.loadDwasmScript().then(() => {
        console.log('Dwasm engine script loaded');
      }).catch(reject);
    });
  }

  /**
   * Load Dwasm engine script
   */
  private async loadDwasmScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if script already exists
      if (document.querySelector('script[src*="index.js"]')) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = '/dwasm/index.js'; // Path to Dwasm build
      script.async = true;
      
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Dwasm engine'));
      
      document.body.appendChild(script);
    });
  }

  /**
   * Pause game
   */
  pauseGame(): void {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
      this.performanceMonitor.stop();
      this.exitPointerLock();
    }
  }

  /**
   * Resume game
   */
  resumeGame(): void {
    if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
      this.performanceMonitor.start();
      this.requestPointerLock();
    }
  }

  /**
   * Stop game and return to menu
   */
  stopGame(): void {
    this.setState(GameState.LANDING);
    this.currentGame = null;
    this.performanceMonitor.stop();
    this.performanceMonitor.reset();
    this.exitPointerLock();

    // Clean up canvas
    if (this.canvas) {
      this.canvas.style.display = 'none';
    }
  }

  /**
   * Request pointer lock
   */
  private requestPointerLock(): void {
    if (this.canvas && !this.pointerLockEnabled) {
      this.canvas.requestPointerLock();
    }
  }

  /**
   * Exit pointer lock
   */
  private exitPointerLock(): void {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  /**
   * Set up pointer lock event handlers
   */
  private setupPointerLockHandlers(): void {
    document.addEventListener('pointerlockchange', () => {
      this.pointerLockEnabled = document.pointerLockElement !== null;
      
      // Auto-pause when pointer lock is lost during gameplay
      if (!this.pointerLockEnabled && this.state === GameState.PLAYING) {
        this.pauseGame();
      }
    });

    document.addEventListener('pointerlockerror', () => {
      console.error('Pointer lock error');
    });
  }

  /**
   * Set up page visibility handler
   */
  private setupVisibilityHandler(): void {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === GameState.PLAYING) {
        this.pauseGame();
      }
    });
  }

  /**
   * Get current game
   */
  getCurrentGame(): GameMetadata | null {
    return this.currentGame;
  }
}
