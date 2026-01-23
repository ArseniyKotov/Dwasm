import React, { useState, useEffect } from 'react';
import { getSaveFileManager } from '@/services/saveFileManager';
import { formatDate, formatDuration, downloadBlob } from '@/utils/helpers';
import type { SaveSlot, SaveFile } from '@/types';

interface SaveManagerProps {
  wadCombination: { iwadId: string; pwadIds: string[] } | null;
  onLoad?: (saveFile: SaveFile) => void;
  onClose?: () => void;
}

export const SaveManager: React.FC<SaveManagerProps> = ({ wadCombination, onLoad, onClose }) => {
  const [slots, setSlots] = useState<SaveSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  useEffect(() => {
    if (wadCombination) {
      loadSaveSlots();
    }
  }, [wadCombination]);

  const loadSaveSlots = async () => {
    if (!wadCombination) return;

    try {
      setLoading(true);
      const manager = getSaveFileManager();
      manager.setWADCombination(wadCombination.iwadId, wadCombination.pwadIds);
      const savedSlots = await manager.getSaveSlots();
      setSlots(savedSlots);
    } catch (error) {
      console.error('Failed to load save slots:', error);
      alert('Failed to load save slots');
    } finally {
      setLoading(false);
    }
  };

  const handleLoad = (saveFile: SaveFile) => {
    onLoad?.(saveFile);
  };

  const handleDelete = async (slot: number) => {
    if (!confirm('Delete this save file?')) return;

    try {
      const manager = getSaveFileManager();
      await manager.deleteSaveFile(slot);
      await loadSaveSlots();
    } catch (error) {
      alert(`Failed to delete save: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleExport = async (slot: number) => {
    try {
      const manager = getSaveFileManager();
      const blob = await manager.exportSaveFile(slot);
      const save = await manager.getSaveFile(slot);
      const filename = `${save?.name || `save_${slot}`}_${Date.now()}.json`;
      downloadBlob(blob, filename);
    } catch (error) {
      alert(`Failed to export save: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleImport = async (slot: number) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file || !wadCombination) return;

      try {
        const manager = getSaveFileManager();
        const iwad = await import('@/services/database').then(m => m.getWAD(wadCombination.iwadId));
        const pwads = await Promise.all(
          wadCombination.pwadIds.map(id => 
            import('@/services/database').then(m => m.getWAD(id))
          )
        );
        
        const wadFiles = [
          iwad?.name || '',
          ...pwads.filter(Boolean).map(p => p!.name)
        ].filter(Boolean);

        await manager.importSaveFile(slot, file, wadFiles);
        await loadSaveSlots();
      } catch (error) {
        alert(`Failed to import save: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    };

    input.click();
  };

  if (loading) {
    return (
      <div className="save-manager loading">
        <div className="spinner"></div>
        <p>Loading save files...</p>
      </div>
    );
  }

  if (!wadCombination) {
    return (
      <div className="save-manager empty">
        <p>No WAD combination selected</p>
      </div>
    );
  }

  return (
    <div className="save-manager">
      <div className="save-manager-header">
        <h2>Save Files</h2>
        {onClose && (
          <button className="btn-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="save-slots">
        {slots.map(slot => (
          <div
            key={slot.slot}
            className={`save-slot ${slot.occupied ? 'occupied' : 'empty'} ${selectedSlot === slot.slot ? 'selected' : ''}`}
            onClick={() => setSelectedSlot(slot.slot)}
          >
            <div className="slot-number">Slot {slot.slot + 1}</div>
            
            {slot.occupied && slot.saveFile ? (
              <div className="save-info">
                <h4>{slot.saveFile.name}</h4>
                <div className="save-meta">
                  <span>Map: {slot.saveFile.metadata.mapName}</span>
                  <span>Skill: {slot.saveFile.metadata.skillLevel}</span>
                  {slot.saveFile.metadata.playTime > 0 && (
                    <span>Time: {formatDuration(slot.saveFile.metadata.playTime)}</span>
                  )}
                </div>
                <div className="save-stats">
                  <span>K: {slot.saveFile.metadata.kills}%</span>
                  <span>I: {slot.saveFile.metadata.items}%</span>
                  <span>S: {slot.saveFile.metadata.secrets}%</span>
                </div>
                <div className="save-date">
                  {formatDate(slot.saveFile.updatedAt)}
                </div>
                
                <div className="save-actions">
                  <button
                    className="btn-small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLoad(slot.saveFile!);
                    }}
                  >
                    Load
                  </button>
                  <button
                    className="btn-small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleExport(slot.slot);
                    }}
                  >
                    Export
                  </button>
                  <button
                    className="btn-small danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(slot.slot);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <div className="save-empty">
                <p>Empty Slot</p>
                <button
                  className="btn-small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleImport(slot.slot);
                  }}
                >
                  Import
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
