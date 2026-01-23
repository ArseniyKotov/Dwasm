import React, { useState, useEffect } from 'react';
import { getAllWADs, deleteWAD } from '@/services/database';
import { formatBytes, formatDate } from '@/utils/helpers';
import type { WADFile } from '@/types';

interface WADListProps {
  onSelect?: (wad: WADFile) => void;
  onDelete?: (wad: WADFile) => void;
  selectedIds?: string[];
  filterType?: 'IWAD' | 'PWAD' | 'all';
}

export const WADList: React.FC<WADListProps> = ({
  onSelect,
  onDelete,
  selectedIds = [],
  filterType = 'all',
}) => {
  const [wads, setWads] = useState<WADFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWADs();
  }, [filterType]);

  const loadWADs = async () => {
    try {
      setLoading(true);
      const allWads = await getAllWADs();
      
      const filtered = filterType === 'all' 
        ? allWads 
        : allWads.filter(wad => wad.type === filterType);
      
      setWads(filtered.sort((a, b) => 
        b.uploadedAt.getTime() - a.uploadedAt.getTime()
      ));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load WAD files');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (wad: WADFile) => {
    if (!confirm(`Delete ${wad.name}?`)) {
      return;
    }

    try {
      await deleteWAD(wad.id);
      await loadWADs();
      onDelete?.(wad);
    } catch (err) {
      alert(`Failed to delete: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleSelect = (wad: WADFile) => {
    onSelect?.(wad);
  };

  if (loading) {
    return (
      <div className="wad-list loading">
        <div className="spinner"></div>
        <p>Loading WAD files...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="wad-list error">
        <p>Error: {error}</p>
        <button onClick={loadWADs}>Retry</button>
      </div>
    );
  }

  if (wads.length === 0) {
    return (
      <div className="wad-list empty">
        <p>No {filterType !== 'all' ? filterType : 'WAD'} files found</p>
        <p className="hint">Upload WAD files to get started</p>
      </div>
    );
  }

  return (
    <div className="wad-list">
      <div className="wad-list-header">
        <h3>{filterType !== 'all' ? `${filterType} Files` : 'All WAD Files'}</h3>
        <span className="count">{wads.length} file{wads.length !== 1 ? 's' : ''}</span>
      </div>
      
      <div className="wad-items">
        {wads.map(wad => (
          <div
            key={wad.id}
            className={`wad-item ${selectedIds.includes(wad.id) ? 'selected' : ''}`}
            onClick={() => handleSelect(wad)}
          >
            <div className="wad-icon">
              <span className={`type-badge ${wad.type.toLowerCase()}`}>
                {wad.type}
              </span>
            </div>
            
            <div className="wad-info">
              <h4>{wad.name}</h4>
              <div className="wad-meta">
                <span>{formatBytes(wad.size)}</span>
                <span>•</span>
                <span>{wad.lumps.length} lumps</span>
                <span>•</span>
                <span>{formatDate(wad.uploadedAt)}</span>
              </div>
            </div>
            
            <div className="wad-actions">
              <button
                className="btn-icon delete"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(wad);
                }}
                title="Delete"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
