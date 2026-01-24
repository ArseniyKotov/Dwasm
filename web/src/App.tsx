import React, { useState, useEffect } from 'react';
import { initDB } from '@/services/database';
import { checkBrowserCompatibility } from '@/utils/browserDetection';
import { requestAudioPermission } from '@/utils/permissions';
import { getAudioManager } from '@/services/audioManager';
import { BrowserWarning } from '@/components/BrowserWarning';
import { FileUpload } from '@/components/FileUpload';
import { WADList } from '@/components/WADList';
import { GameConfig } from '@/components/GameConfig';
import { GameCanvas } from '@/components/GameCanvas';
import { SaveManager } from '@/components/SaveManager';
import { QualitySettings } from '@/components/QualitySettings';
import { AudioControls } from '@/components/AudioControls';
import { StorageManager } from '@/components/StorageManager';
import { HelpSystem } from '@/components/HelpSystem';
import type { BrowserCompatibility, GameConfiguration, WADFile } from '@/types';
import '@/styles/main.css';

type View = 'upload' | 'config' | 'game' | 'saves' | 'settings' | 'help';

export const App: React.FC = () => {
  const [initialized, setInitialized] = useState(false);
  const [compatibility, setCompatibility] = useState<BrowserCompatibility | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [view, setView] = useState<View>('upload');
  const [gameConfig, setGameConfig] = useState<{config: GameConfiguration; args: string[]} | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initialize();
  }, []);

  const initialize = async () => {
    try {
      // Check browser compatibility
      const compat = checkBrowserCompatibility();
      setCompatibility(compat);
      
      if (!compat.supported) {
        setShowWarning(true);
        return;
      }

      if (compat.warnings.length > 0) {
        setShowWarning(true);
      }

      // Initialize IndexedDB
      await initDB();

      // Initialize audio manager
      const audioManager = getAudioManager();
      await audioManager.initialize();

      // Request audio permission
      await requestAudioPermission();

      setInitialized(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize application');
    }
  };

  const handleUploadComplete = (wad: WADFile) => {
    console.log('WAD uploaded:', wad.name);
    // Auto-switch to config view if we have an IWAD
    if (wad.type === 'IWAD') {
      setView('config');
    }
  };

  const handleConfigComplete = (config: GameConfiguration, args: string[]) => {
    setGameConfig({ config, args });
    setView('game');
  };

  const handleGameExit = () => {
    setGameConfig(null);
    setView('config');
  };

  const handleError = (errorMsg: string) => {
    setError(errorMsg);
    setTimeout(() => setError(null), 5000);
  };

  if (error) {
    return (
      <div className="app error-screen">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Reload</button>
        </div>
      </div>
    );
  }

  if (!initialized) {
    return (
      <div className="app loading-screen">
        {showWarning && compatibility ? (
          <BrowserWarning compatibility={compatibility} />
        ) : (
          <>
            <div className="spinner"></div>
            <p>Initializing Dwasm Platform...</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>Dwasm</h1>
          <p className="subtitle">DOOM WebAssembly Platform</p>
        </div>
        
        <nav className="nav-tabs">
          <button
            className={`nav-tab ${view === 'upload' ? 'active' : ''}`}
            onClick={() => setView('upload')}
          >
            📁 Upload WADs
          </button>
          <button
            className={`nav-tab ${view === 'config' ? 'active' : ''}`}
            onClick={() => setView('config')}
          >
            ⚙️ Configure
          </button>
          <button
            className={`nav-tab ${view === 'saves' ? 'active' : ''}`}
            onClick={() => setView('saves')}
          >
            💾 Save Files
          </button>
          <button
            className={`nav-tab ${view === 'settings' ? 'active' : ''}`}
            onClick={() => setView('settings')}
          >
            🎛️ Settings
          </button>
          <button
            className={`nav-tab ${view === 'help' ? 'active' : ''}`}
            onClick={() => setView('help')}
          >
            ❓ Help
          </button>
        </nav>
      </header>

      {showWarning && compatibility && (
        <BrowserWarning
          compatibility={compatibility}
          onDismiss={() => setShowWarning(false)}
        />
      )}

      <main className="app-main">
        {view === 'upload' && (
          <div className="view-upload">
            <FileUpload
              onUploadComplete={handleUploadComplete}
              onError={handleError}
              onShowHelp={() => setView('help')}
            />
            <div className="wad-lists">
              <WADList filterType="IWAD" />
              <WADList filterType="PWAD" />
            </div>
          </div>
        )}

        {view === 'config' && (
          <div className="view-config">
            <GameConfig
              onConfigComplete={handleConfigComplete}
              onCancel={() => setView('upload')}
            />
          </div>
        )}

        {view === 'game' && gameConfig && (
          <div className="view-game">
            <GameCanvas
              config={gameConfig.config}
              args={gameConfig.args}
              onExit={handleGameExit}
            />
          </div>
        )}

        {view === 'saves' && (
          <div className="view-saves">
            <SaveManager
              wadCombination={
                gameConfig
                  ? { iwadId: gameConfig.config.iwad, pwadIds: gameConfig.config.pwads }
                  : null
              }
              onClose={() => setView('config')}
            />
          </div>
        )}

        {view === 'settings' && (
          <div className="view-settings">
            <div className="settings-grid">
              <div className="settings-section">
                <QualitySettings />
              </div>
              <div className="settings-section">
                <AudioControls />
              </div>
              <div className="settings-section">
                <StorageManager />
              </div>
            </div>
          </div>
        )}

        {view === 'help' && (
          <div className="view-help">
            <HelpSystem onClose={() => setView('upload')} />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>
          Dwasm is based on PrBoom+ and PrBoomX. Not affiliated with id Software.
        </p>
        <p className="version">Phase 3: Performance and User Experience</p>
      </footer>
    </div>
  );
};
