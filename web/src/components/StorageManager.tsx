import React, { useState, useEffect } from 'react';
import { 
  checkStorageQuota, 
  getStorageBreakdown, 
  formatBytes, 
  getStorageStatus,
  requestPersistentStorage,
  isPersisted,
  StorageQuotaInfo,
  StorageBreakdown 
} from '@/utils/storageQuota';

export const StorageManager: React.FC = () => {
  const [quotaInfo, setQuotaInfo] = useState<StorageQuotaInfo | null>(null);
  const [breakdown, setBreakdown] = useState<StorageBreakdown | null>(null);
  const [persistent, setPersistent] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStorageInfo();
  }, []);

  const loadStorageInfo = async () => {
    setLoading(true);
    try {
      const [quota, usage, isPers] = await Promise.all([
        checkStorageQuota(),
        getStorageBreakdown(),
        isPersisted(),
      ]);
      setQuotaInfo(quota);
      setBreakdown(usage);
      setPersistent(isPers);
    } catch (error) {
      console.error('Failed to load storage info:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPersistent = async () => {
    const granted = await requestPersistentStorage();
    setPersistent(granted);
    if (granted) {
      alert('Persistent storage granted! Your data is now less likely to be cleared by the browser.');
    } else {
      alert('Persistent storage request denied. Your data may be cleared when storage is low.');
    }
  };

  if (loading) {
    return (
      <div className="storage-manager loading">
        <div className="spinner"></div>
        <p>Loading storage information...</p>
      </div>
    );
  }

  if (!quotaInfo) {
    return (
      <div className="storage-manager error">
        <p>Failed to load storage information.</p>
      </div>
    );
  }

  const status = getStorageStatus(quotaInfo);
  const statusColor = {
    healthy: '#4caf50',
    warning: '#ff9800',
    critical: '#f44336',
  }[status.status];

  return (
    <div className="storage-manager">
      <h3>Storage Management</h3>

      {!quotaInfo.supported && (
        <div className="warning-banner">
          <span className="icon">⚠️</span>
          <p>Storage quota information is not available in this browser.</p>
        </div>
      )}

      {quotaInfo.supported && (
        <>
          <div className="storage-overview">
            <div className="storage-stat">
              <span className="label">Used:</span>
              <span className="value">{formatBytes(quotaInfo.usage)}</span>
            </div>
            <div className="storage-stat">
              <span className="label">Total:</span>
              <span className="value">{formatBytes(quotaInfo.quota)}</span>
            </div>
            <div className="storage-stat">
              <span className="label">Available:</span>
              <span className="value">{formatBytes(quotaInfo.available)}</span>
            </div>
          </div>

          <div className="storage-bar-container">
            <div className="storage-bar">
              <div 
                className="storage-bar-fill" 
                style={{ 
                  width: `${quotaInfo.percentage}%`,
                  backgroundColor: statusColor 
                }}
              />
            </div>
            <div className="storage-percentage" style={{ color: statusColor }}>
              {quotaInfo.percentage.toFixed(1)}% used
            </div>
          </div>

          <div className="storage-status" style={{ borderLeftColor: statusColor }}>
            <span className="status-icon" style={{ color: statusColor }}>
              {status.status === 'healthy' && '✓'}
              {status.status === 'warning' && '⚠'}
              {status.status === 'critical' && '✕'}
            </span>
            <span className="status-message">{status.message}</span>
          </div>
        </>
      )}

      {breakdown && (
        <div className="storage-breakdown">
          <h4>Storage Breakdown</h4>
          <div className="breakdown-item">
            <span className="category">WAD Files:</span>
            <span className="size">{formatBytes(breakdown.wads)}</span>
          </div>
          <div className="breakdown-item">
            <span className="category">Save Files:</span>
            <span className="size">{formatBytes(breakdown.saves)}</span>
          </div>
          <div className="breakdown-item">
            <span className="category">Configuration:</span>
            <span className="size">{formatBytes(breakdown.config)}</span>
          </div>
          <div className="breakdown-item total">
            <span className="category">Total:</span>
            <span className="size">{formatBytes(breakdown.total)}</span>
          </div>
        </div>
      )}

      <div className="storage-actions">
        {!persistent && (
          <button className="btn-request-persistent" onClick={handleRequestPersistent}>
            Request Persistent Storage
          </button>
        )}
        {persistent && (
          <div className="persistent-status">
            <span className="icon">✓</span>
            <span>Persistent storage is enabled</span>
          </div>
        )}
        <button className="btn-refresh" onClick={loadStorageInfo}>
          Refresh
        </button>
      </div>

      <div className="storage-info">
        <h4>About Storage</h4>
        <ul>
          <li>WAD files and save games are stored in your browser's IndexedDB.</li>
          <li>Most browsers allocate at least 50MB per website, often much more.</li>
          <li>Persistent storage prevents the browser from clearing data when storage is low.</li>
          <li>You can free up space by deleting unused WAD files or old save games.</li>
        </ul>
      </div>
    </div>
  );
};
