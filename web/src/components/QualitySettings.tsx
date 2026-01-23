import React, { useState, useEffect } from 'react';
import { PerformanceMonitor, getQualityPreset, QualityPreset, PerformanceMetrics } from '@/utils/performanceMonitor';

interface QualitySettingsProps {
  onSettingsChange?: (preset: QualityPreset) => void;
  monitor?: PerformanceMonitor;
}

export const QualitySettings: React.FC<QualitySettingsProps> = ({ 
  onSettingsChange,
  monitor 
}) => {
  const [selectedPreset, setSelectedPreset] = useState<QualityPreset>('high');
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestion, setSuggestion] = useState<{
    preset: QualityPreset;
    reason: string;
  } | null>(null);

  useEffect(() => {
    if (!monitor) return;

    const unsubscribe = monitor.onMetricsUpdate((newMetrics) => {
      setMetrics(newMetrics);

      // Check if we should suggest quality adjustment
      const adjustment = monitor.suggestQualityAdjustment(selectedPreset);
      if (adjustment.shouldAdjust) {
        setSuggestion({
          preset: adjustment.suggestedPreset,
          reason: adjustment.reason,
        });
        setShowSuggestion(true);
      }
    });

    return unsubscribe;
  }, [monitor, selectedPreset]);

  const handlePresetChange = (preset: QualityPreset) => {
    setSelectedPreset(preset);
    setShowSuggestion(false);
    setSuggestion(null);
    onSettingsChange?.(preset);
  };

  const applySuggestion = () => {
    if (suggestion) {
      handlePresetChange(suggestion.preset);
    }
  };

  const settings = getQualityPreset(selectedPreset);

  const getStabilityColor = (stability: string) => {
    switch (stability) {
      case 'stable': return '#4caf50';
      case 'unstable': return '#ff9800';
      case 'poor': return '#f44336';
      default: return '#999';
    }
  };

  return (
    <div className="quality-settings">
      <h3>Graphics Quality</h3>

      {metrics && (
        <div className="performance-metrics">
          <div className="metric">
            <span className="label">FPS:</span>
            <span className="value" style={{ color: getStabilityColor(metrics.stability) }}>
              {metrics.fps}
            </span>
          </div>
          <div className="metric">
            <span className="label">Frame Time:</span>
            <span className="value">{metrics.frameTime.toFixed(2)}ms</span>
          </div>
          <div className="metric">
            <span className="label">Status:</span>
            <span className="value status" style={{ color: getStabilityColor(metrics.stability) }}>
              {metrics.stability}
            </span>
          </div>
        </div>
      )}

      {showSuggestion && suggestion && (
        <div className="quality-suggestion">
          <div className="suggestion-content">
            <span className="icon">⚠️</span>
            <div className="suggestion-text">
              <p>{suggestion.reason}</p>
              <p>
                Suggested: <strong>{suggestion.preset.toUpperCase()}</strong>
              </p>
            </div>
          </div>
          <div className="suggestion-actions">
            <button className="btn-apply" onClick={applySuggestion}>
              Apply Suggestion
            </button>
            <button className="btn-dismiss" onClick={() => setShowSuggestion(false)}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="preset-selector">
        {(['ultra', 'high', 'medium', 'low', 'potato'] as QualityPreset[]).map((preset) => (
          <button
            key={preset}
            className={`preset-button ${selectedPreset === preset ? 'active' : ''}`}
            onClick={() => handlePresetChange(preset)}
          >
            {preset.charAt(0).toUpperCase() + preset.slice(1)}
          </button>
        ))}
      </div>

      <div className="settings-details">
        <div className="setting-item">
          <span className="setting-label">Resolution Scale:</span>
          <span className="setting-value">{(settings.resolution * 100).toFixed(0)}%</span>
        </div>
        <div className="setting-item">
          <span className="setting-label">Texture Filtering:</span>
          <span className="setting-value">{settings.filtering}</span>
        </div>
        <div className="setting-item">
          <span className="setting-label">Render Mode:</span>
          <span className="setting-value">{settings.renderMode}</span>
        </div>
        <div className="setting-item">
          <span className="setting-label">Shadows:</span>
          <span className="setting-value">{settings.shadows ? 'On' : 'Off'}</span>
        </div>
        <div className="setting-item">
          <span className="setting-label">Particles:</span>
          <span className="setting-value">{settings.particles ? 'On' : 'Off'}</span>
        </div>
      </div>

      <div className="quality-info">
        <p className="info-text">
          Quality settings can be adjusted to improve performance on slower devices.
          The system will automatically suggest adjustments if performance issues are detected.
        </p>
      </div>
    </div>
  );
};
