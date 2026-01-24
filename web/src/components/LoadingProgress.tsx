import React from 'react';
import { LoadProgress } from '@/utils/progressiveLoader';

interface LoadingProgressProps {
  progress: LoadProgress;
}

export const LoadingProgress: React.FC<LoadingProgressProps> = ({ progress }) => {
  const getStageDisplay = (stage: LoadProgress['stage']): string => {
    switch (stage) {
      case 'downloading': return 'Downloading';
      case 'compiling': return 'Compiling';
      case 'instantiating': return 'Initializing';
      case 'complete': return 'Complete';
      default: return 'Loading';
    }
  };

  const getStageIcon = (stage: LoadProgress['stage']): string => {
    switch (stage) {
      case 'downloading': return '⬇️';
      case 'compiling': return '⚙️';
      case 'instantiating': return '🚀';
      case 'complete': return '✅';
      default: return '⏳';
    }
  };

  return (
    <div className="loading-progress">
      <div className="progress-header">
        <span className="stage-icon">{getStageIcon(progress.stage)}</span>
        <h3>{getStageDisplay(progress.stage)}</h3>
      </div>

      <div className="progress-bar-container">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${progress.percentage}%` }}
        />
        <div className="progress-bar-text">
          {progress.percentage.toFixed(1)}%
        </div>
      </div>

      <div className="progress-message">
        {progress.message}
      </div>

      {progress.total > 0 && progress.stage === 'downloading' && (
        <div className="progress-details">
          <span>
            {formatBytes(progress.loaded)} / {formatBytes(progress.total)}
          </span>
        </div>
      )}
    </div>
  );
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
