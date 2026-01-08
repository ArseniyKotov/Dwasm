import { GameState, Settings } from './types';
import { StateCoordinator } from './services/StateCoordinator';
import { LandingPage } from './components/LandingPage';
import { LoadingScreen } from './components/LoadingScreen';
import { ErrorDialog } from './components/ErrorDialog';
import { PauseMenu } from './components/PauseMenu';
import { SettingsPanel } from './components/SettingsPanel';
import { FPSCounter } from './components/FPSCounter';
import './styles/main.css';
import './styles/landing.css';
import './styles/overlays.css';

/**
 * Main Application Class - Doom Browser Player
 */
class DoomBrowserPlayer {
  private coordinator: StateCoordinator;
  private landingPage: LandingPage;
  private loadingScreen: LoadingScreen;
  private errorDialog: ErrorDialog;
  private pauseMenu: PauseMenu;
  private settingsPanel: SettingsPanel;
  private fpsCounter: FPSCounter;
  private canvas: HTMLCanvasElement;
  private settings: Settings;

  constructor() {
    // Initialize settings with defaults
    this.settings = this.loadSettings();

    // Create coordinator
    this.coordinator = new StateCoordinator();

    // Create canvas
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'game-canvas';
    this.canvas.tabIndex = -1;
    document.body.appendChild(this.canvas);

    // Create UI containers
    const landingContainer = this.createContainer('landing-container');
    const loadingContainer = this.createContainer('loading-container');
    const errorContainer = this.createContainer('error-container');
    const pauseContainer = this.createContainer('pause-container');
    const settingsContainer = this.createContainer('settings-container');

    // Initialize components
    this.landingPage = new LandingPage(landingContainer);
    this.loadingScreen = new LoadingScreen(loadingContainer);
    this.errorDialog = new ErrorDialog(errorContainer);
    this.pauseMenu = new PauseMenu(pauseContainer);
    this.settingsPanel = new SettingsPanel(settingsContainer, this.settings);
    this.fpsCounter = new FPSCounter(document.body);

    // Set up event handlers
    this.setupEventHandlers();
  }

  /**
   * Initialize the application
   */
  async initialize(): Promise<void> {
    try {
      console.log('🎮 Initializing Doom Browser Player...');

      // Initialize coordinator
      await this.coordinator.initialize();

      // Set up state change handler
      this.coordinator.onStateChange((state) => this.handleStateChange(state));

      // Set up asset manager progress tracking
      this.coordinator.getAssetManager().onProgress((progress) => {
        this.loadingScreen.updateProgress(progress);
      });

      // Set up error handling
      this.coordinator.getErrorManager().onError((error) => {
        const recovery = this.coordinator.getErrorManager().getRecoveryStrategy(error.type);
        this.errorDialog.show(error, recovery.message);
      });

      // Set up performance monitoring
      this.coordinator.getPerformanceMonitor().onMetricsUpdate((metrics) => {
        if (this.settings.debug) {
          this.fpsCounter.update(metrics);
        }
      });

      // Apply initial settings
      this.applySettings();

      // Show landing page
      this.landingPage.render();
      this.handleStateChange(GameState.LANDING);

      console.log('✅ Doom Browser Player initialized successfully');

    } catch (error) {
      console.error('❌ Failed to initialize:', error);
      this.coordinator.getErrorManager().handleError(error, 'initialization');
    }
  }

  /**
   * Create a UI container
   */
  private createContainer(id: string): HTMLElement {
    const container = document.createElement('div');
    container.id = id;
    container.className = 'hidden';
    document.body.appendChild(container);
    return container;
  }

  /**
   * Set up event handlers
   */
  private setupEventHandlers(): void {
    // Landing page - game selection
    this.landingPage.onGameSelect(async (game) => {
      try {
        this.loadingScreen.render(game.title);
        await this.coordinator.startGame(game, this.canvas);
      } catch (error) {
        console.error('Failed to start game:', error);
      }
    });

    // Error dialog - action handlers
    this.errorDialog.onRetry(async () => {
      const game = this.coordinator.getCurrentGame();
      if (game) {
        this.loadingScreen.render(game.title);
        try {
          // Clear cache and retry
          await this.coordinator.getAssetManager().clearCache();
          await this.coordinator.startGame(game, this.canvas);
        } catch (error) {
          console.error('Retry failed:', error);
        }
      }
    });

    this.errorDialog.onRestart(async () => {
      const game = this.coordinator.getCurrentGame();
      if (game) {
        this.loadingScreen.render(game.title);
        try {
          await this.coordinator.startGame(game, this.canvas);
        } catch (error) {
          console.error('Restart failed:', error);
        }
      }
    });

    this.errorDialog.onMenu(() => {
      this.coordinator.stopGame();
    });

    // Pause menu - action handlers
    this.pauseMenu.onResume(() => {
      this.coordinator.resumeGame();
    });

    this.pauseMenu.onSettings(() => {
      this.settingsPanel.show();
    });

    this.pauseMenu.onExit(() => {
      this.coordinator.stopGame();
    });

    // Settings panel - handlers
    this.settingsPanel.onClose(() => {
      if (this.coordinator.getState() === GameState.PAUSED) {
        this.pauseMenu.show();
      }
    });

    this.settingsPanel.onSettingsChange((settings) => {
      this.settings = settings;
      this.applySettings();
      this.saveSettings();
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const state = this.coordinator.getState();

      // ESC key - pause/resume
      if (e.key === 'Escape') {
        if (state === GameState.PLAYING) {
          this.coordinator.pauseGame();
        }
      }

      // F key - toggle FPS counter (debug)
      if (e.key === 'f' || e.key === 'F') {
        if (state === GameState.PLAYING || state === GameState.PAUSED) {
          this.settings.debug = !this.settings.debug;
          this.applySettings();
          this.saveSettings();
        }
      }
    });
  }

  /**
   * Handle state changes
   */
  private handleStateChange(state: GameState): void {
    console.log('State changed to:', state);

    // Hide all UI elements
    this.landingPage.hide();
    this.loadingScreen.hide();
    this.errorDialog.hide();
    this.pauseMenu.hide();
    this.settingsPanel.hide();
    this.canvas.classList.remove('active');

    // Show appropriate UI for current state
    switch (state) {
      case GameState.LANDING:
        this.landingPage.show();
        this.fpsCounter.hide();
        break;

      case GameState.LOADING:
        this.loadingScreen.show();
        break;

      case GameState.PLAYING:
        this.canvas.classList.add('active');
        if (this.settings.debug) {
          this.fpsCounter.show();
        }
        break;

      case GameState.PAUSED:
        this.canvas.classList.add('active');
        this.pauseMenu.show();
        break;

      case GameState.ERROR:
        // Error dialog is shown by error manager
        break;
    }
  }

  /**
   * Apply settings
   */
  private applySettings(): void {
    // Apply debug settings
    if (this.settings.debug && this.coordinator.getState() === GameState.PLAYING) {
      this.fpsCounter.show();
    } else {
      this.fpsCounter.hide();
    }

    // Note: Volume and resolution settings would be applied to the engine
    // This would require integration with the Dwasm audio system
    console.log('Applied settings:', this.settings);
  }

  /**
   * Load settings from localStorage
   */
  private loadSettings(): Settings {
    try {
      const stored = localStorage.getItem('doomBrowserPlayerSettings');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load settings:', error);
    }

    // Default settings
    return {
      volume: {
        sfx: 70,
        music: 50
      },
      resolution: '1280x720',
      debug: false
    };
  }

  /**
   * Save settings to localStorage
   */
  private saveSettings(): void {
    try {
      localStorage.setItem('doomBrowserPlayerSettings', JSON.stringify(this.settings));
    } catch (error) {
      console.warn('Failed to save settings:', error);
    }
  }
}

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const app = new DoomBrowserPlayer();
    app.initialize();
  });
} else {
  const app = new DoomBrowserPlayer();
  app.initialize();
}
