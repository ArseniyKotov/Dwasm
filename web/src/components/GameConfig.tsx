import React, { useState, useEffect } from 'react';
import { GAME_PRESETS, SKILL_LEVELS, buildCommandLineArgs } from '@/utils/gameConfig';
import { getAllWADs } from '@/services/database';
import type { GameConfiguration, CustomConfig, WADFile } from '@/types';

interface GameConfigProps {
  onConfigComplete: (config: GameConfiguration, args: string[]) => void;
  onCancel?: () => void;
}

export const GameConfig: React.FC<GameConfigProps> = ({ onConfigComplete, onCancel }) => {
  const [wads, setWads] = useState<{ iwads: WADFile[]; pwads: WADFile[] }>({ iwads: [], pwads: [] });
  const [selectedIWAD, setSelectedIWAD] = useState<string>('');
  const [selectedPWADs, setSelectedPWADs] = useState<string[]>([]);
  const [usePreset, setUsePreset] = useState(true);
  const [presetId, setPresetId] = useState('');
  
  const [customConfig, setCustomConfig] = useState<CustomConfig>({
    args: [],
    fastMonsters: false,
    noMonsters: false,
    respawnMonsters: false,
    turboSpeed: 100,
    skillLevel: 3,
  });

  useEffect(() => {
    loadWADs();
  }, []);

  const loadWADs = async () => {
    const allWads = await getAllWADs();
    const iwads = allWads.filter(w => w.type === 'IWAD');
    const pwads = allWads.filter(w => w.type === 'PWAD');
    setWads({ iwads, pwads });

    if (iwads.length > 0) {
      setSelectedIWAD(iwads[0].id);
    }
  };

  const handlePWADToggle = (wadId: string) => {
    setSelectedPWADs(prev =>
      prev.includes(wadId)
        ? prev.filter(id => id !== wadId)
        : [...prev, wadId]
    );
  };

  const handleLaunch = () => {
    if (!selectedIWAD) {
      alert('Please select an IWAD file');
      return;
    }

    const args = buildCommandLineArgs(
      customConfig.skillLevel,
      customConfig.warpEpisode,
      customConfig.warpMap,
      customConfig.fastMonsters,
      customConfig.noMonsters,
      customConfig.respawnMonsters,
      customConfig.turboSpeed !== 100 ? customConfig.turboSpeed : undefined
    );

    // Add custom args
    args.push(...customConfig.args);

    const config: GameConfiguration = {
      preset: usePreset ? GAME_PRESETS.find(p => p.id === presetId) : undefined,
      customConfig,
      iwad: selectedIWAD,
      pwads: selectedPWADs,
    };

    onConfigComplete(config, args);
  };

  return (
    <div className="game-config">
      <h2>Game Configuration</h2>

      <section className="config-section">
        <h3>Select IWAD (Required)</h3>
        {wads.iwads.length === 0 ? (
          <p className="hint">No IWAD files available. Please upload an IWAD first.</p>
        ) : (
          <div className="wad-selector">
            {wads.iwads.map(wad => (
              <label key={wad.id} className="wad-option">
                <input
                  type="radio"
                  name="iwad"
                  value={wad.id}
                  checked={selectedIWAD === wad.id}
                  onChange={() => setSelectedIWAD(wad.id)}
                />
                <span className="wad-name">{wad.name}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="config-section">
        <h3>Select PWADs (Optional)</h3>
        {wads.pwads.length === 0 ? (
          <p className="hint">No PWAD files available. You can play without PWADs.</p>
        ) : (
          <div className="wad-selector multi">
            {wads.pwads.map(wad => (
              <label key={wad.id} className="wad-option">
                <input
                  type="checkbox"
                  checked={selectedPWADs.includes(wad.id)}
                  onChange={() => handlePWADToggle(wad.id)}
                />
                <span className="wad-name">{wad.name}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="config-section">
        <h3>Skill Level</h3>
        <select
          className="skill-select"
          value={customConfig.skillLevel}
          onChange={(e) => setCustomConfig({ ...customConfig, skillLevel: parseInt(e.target.value) })}
        >
          {SKILL_LEVELS.map(skill => (
            <option key={skill.level} value={skill.level}>
              {skill.name} - {skill.description}
            </option>
          ))}
        </select>
      </section>

      <section className="config-section">
        <h3>Game Options</h3>
        <div className="options-grid">
          <label className="option-checkbox">
            <input
              type="checkbox"
              checked={customConfig.fastMonsters}
              onChange={(e) => setCustomConfig({ ...customConfig, fastMonsters: e.target.checked })}
            />
            <span>Fast Monsters</span>
          </label>

          <label className="option-checkbox">
            <input
              type="checkbox"
              checked={customConfig.noMonsters}
              onChange={(e) => setCustomConfig({ ...customConfig, noMonsters: e.target.checked })}
            />
            <span>No Monsters</span>
          </label>

          <label className="option-checkbox">
            <input
              type="checkbox"
              checked={customConfig.respawnMonsters}
              onChange={(e) => setCustomConfig({ ...customConfig, respawnMonsters: e.target.checked })}
            />
            <span>Respawn Monsters</span>
          </label>
        </div>

        <div className="option-slider">
          <label>
            <span>Turbo Speed: {customConfig.turboSpeed}%</span>
            <input
              type="range"
              min="50"
              max="200"
              value={customConfig.turboSpeed}
              onChange={(e) => setCustomConfig({ ...customConfig, turboSpeed: parseInt(e.target.value) })}
            />
          </label>
        </div>
      </section>

      <section className="config-section">
        <h3>Warp to Level (Optional)</h3>
        <div className="warp-inputs">
          <label>
            <span>Episode</span>
            <input
              type="number"
              min="1"
              max="4"
              value={customConfig.warpEpisode || ''}
              onChange={(e) => setCustomConfig({
                ...customConfig,
                warpEpisode: e.target.value ? parseInt(e.target.value) : undefined
              })}
              placeholder="1-4"
            />
          </label>

          <label>
            <span>Map</span>
            <input
              type="number"
              min="1"
              max="32"
              value={customConfig.warpMap || ''}
              onChange={(e) => setCustomConfig({
                ...customConfig,
                warpMap: e.target.value ? parseInt(e.target.value) : undefined
              })}
              placeholder="1-32"
            />
          </label>
        </div>
        <p className="hint">Leave empty to start from the beginning</p>
      </section>

      <div className="config-actions">
        {onCancel && (
          <button className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button
          className="btn-primary"
          onClick={handleLaunch}
          disabled={!selectedIWAD}
        >
          Launch Game
        </button>
      </div>
    </div>
  );
};
