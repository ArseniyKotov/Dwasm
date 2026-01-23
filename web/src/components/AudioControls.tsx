import React, { useState, useEffect } from 'react';
import { getAudioManager } from '@/services/audioManager';
import type { AudioSettings } from '@/services/audioManager';

interface AudioControlsProps {
  onSettingsChange?: (settings: AudioSettings) => void;
}

export const AudioControls: React.FC<AudioControlsProps> = ({ onSettingsChange }) => {
  const audioManager = getAudioManager();
  const [settings, setSettings] = useState<AudioSettings>(audioManager.getSettings());
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    audioManager.loadSettings();
    setSettings(audioManager.getSettings());
  }, []);

  const handleMasterVolumeChange = (value: number) => {
    audioManager.setMasterVolume(value);
    const newSettings = audioManager.getSettings();
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const handleMusicVolumeChange = (value: number) => {
    audioManager.setMusicVolume(value);
    const newSettings = audioManager.getSettings();
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const handleSFXVolumeChange = (value: number) => {
    audioManager.setSFXVolume(value);
    const newSettings = audioManager.getSettings();
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const handleSynthTypeChange = (type: 'opl2' | 'timidity' | 'native') => {
    audioManager.setMusicSynthType(type);
    const newSettings = audioManager.getSettings();
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const handleToggleEnabled = () => {
    audioManager.setEnabled(!settings.enabled);
    const newSettings = audioManager.getSettings();
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  return (
    <div className="audio-controls">
      <div className="audio-header" onClick={() => setExpanded(!expanded)}>
        <h3>
          <span className="icon">{settings.enabled ? '🔊' : '🔇'}</span>
          Audio Settings
        </h3>
        <button className="toggle-button">
          {expanded ? '▼' : '▶'}
        </button>
      </div>

      {expanded && (
        <div className="audio-settings">
          <div className="audio-toggle">
            <label>
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={handleToggleEnabled}
              />
              <span>Enable Audio</span>
            </label>
          </div>

          {settings.enabled && (
            <>
              <div className="volume-control">
                <label>
                  <span className="label-text">Master Volume</span>
                  <span className="volume-value">{Math.round(settings.masterVolume * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.masterVolume * 100}
                  onChange={(e) => handleMasterVolumeChange(parseInt(e.target.value) / 100)}
                  className="volume-slider"
                />
              </div>

              <div className="volume-control">
                <label>
                  <span className="label-text">Music Volume</span>
                  <span className="volume-value">{Math.round(settings.musicVolume * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.musicVolume * 100}
                  onChange={(e) => handleMusicVolumeChange(parseInt(e.target.value) / 100)}
                  className="volume-slider"
                />
              </div>

              <div className="volume-control">
                <label>
                  <span className="label-text">SFX Volume</span>
                  <span className="volume-value">{Math.round(settings.sfxVolume * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.sfxVolume * 100}
                  onChange={(e) => handleSFXVolumeChange(parseInt(e.target.value) / 100)}
                  className="volume-slider"
                />
              </div>

              <div className="synthesis-selector">
                <label>Music Synthesis:</label>
                <div className="synthesis-buttons">
                  <button
                    className={`synth-button ${settings.musicSynthType === 'opl2' ? 'active' : ''}`}
                    onClick={() => handleSynthTypeChange('opl2')}
                    title="OPL2 FM synthesis (authentic DOOM sound)"
                  >
                    OPL2
                  </button>
                  <button
                    className={`synth-button ${settings.musicSynthType === 'timidity' ? 'active' : ''}`}
                    onClick={() => handleSynthTypeChange('timidity')}
                    title="Timidity MIDI synthesis (higher quality)"
                  >
                    Timidity
                  </button>
                  <button
                    className={`synth-button ${settings.musicSynthType === 'native' ? 'active' : ''}`}
                    onClick={() => handleSynthTypeChange('native')}
                    title="Native browser MIDI"
                  >
                    Native
                  </button>
                </div>
              </div>

              <div className="audio-info">
                <p className="info-text">
                  <strong>OPL2:</strong> Authentic DOOM sound using FM synthesis
                  <br />
                  <strong>Timidity:</strong> Higher quality MIDI synthesis
                  <br />
                  <strong>Native:</strong> Uses browser's built-in MIDI support
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
