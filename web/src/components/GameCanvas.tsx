import React, { useEffect, useRef, useState } from 'react';
import { getEngineInstance } from '@/services/engineLoader';
import { getWAD } from '@/services/database';
import { requestFullscreen, exitFullscreen, isFullscreen, setupFullscreenListeners } from '@/utils/permissions';
import type { EngineStatus, GameConfiguration } from '@/types';

interface GameCanvasProps {
  config: GameConfiguration;
  args: string[];
  onExit?: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ config, args, onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [engineStatus, setEngineStatus] = useState<EngineStatus | null>(null);
  const [isFullscreenMode, setIsFullscreenMode] = useState(false);

  useEffect(() => {
    initializeEngine();

    // Setup fullscreen listeners
    const cleanup = setupFullscreenListeners(
      () => setIsFullscreenMode(true),
      () => setIsFullscreenMode(false)
    );

    return () => {
      cleanup();
    };
  }, []);

  const initializeEngine = async () => {
    if (!canvasRef.current) return;

    try {
      const engine = getEngineInstance();
      
      // Subscribe to status changes
      const unsubscribe = engine.onStatusChange(setEngineStatus);

      // Load WAD files
      const wadFiles: Array<{ name: string; data: ArrayBuffer }> = [];

      // Load IWAD
      const iwad = await getWAD(config.iwad);
      if (!iwad) {
        throw new Error('IWAD not found');
      }
      wadFiles.push({ name: iwad.name, data: iwad.data });

      // Load PWADs
      for (const pwadId of config.pwads) {
        const pwad = await getWAD(pwadId);
        if (pwad) {
          wadFiles.push({ name: pwad.name, data: pwad.data });
        }
      }

      // Build command line args
      const finalArgs = ['-iwad', iwad.name];
      
      if (config.pwads.length > 0) {
        finalArgs.push('-file');
        for (const pwadId of config.pwads) {
          const pwad = await getWAD(pwadId);
          if (pwad) {
            finalArgs.push(pwad.name);
          }
        }
      }

      finalArgs.push(...args);

      // Load engine
      await engine.loadEngine(
        {
          wasmPath: '/dwasm/index.wasm',
          jsPath: '/dwasm/index.js',
          dataPath: '/dwasm/index.data',
        },
        canvasRef.current,
        finalArgs
      );

      // Load WAD files into engine filesystem
      await engine.loadWADFiles(wadFiles);

      return () => {
        unsubscribe();
      };
    } catch (error) {
      console.error('Failed to initialize engine:', error);
      alert(`Failed to initialize engine: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleFullscreen = async () => {
    if (!containerRef.current) return;

    if (isFullscreen()) {
      exitFullscreen();
    } else {
      await requestFullscreen(containerRef.current);
    }
  };

  const handleExit = () => {
    if (confirm('Exit game? Unsaved progress will be lost.')) {
      if (isFullscreen()) {
        exitFullscreen();
      }
      onExit?.();
    }
  };

  return (
    <div ref={containerRef} className="game-canvas-container">
      <div className="game-controls">
        <button className="btn-control" onClick={handleFullscreen} title="Toggle Fullscreen">
          {isFullscreenMode ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          )}
        </button>

        <button className="btn-control" onClick={handleExit} title="Exit Game">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>

      {engineStatus && !engineStatus.loaded && (
        <div className="game-status">
          <div className="spinner"></div>
          <p>{engineStatus.error || 'Loading engine...'}</p>
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="game-canvas"
        tabIndex={0}
      />

      <div className="game-hints">
        <p>Press <kbd>ESC</kbd> to access the game menu</p>
        <p>Press <kbd>F1</kbd> for help</p>
      </div>
    </div>
  );
};
