// Storage quota management and monitoring
export interface StorageQuotaInfo {
  usage: number;
  quota: number;
  available: number;
  percentage: number;
  supported: boolean;
}

export interface StorageBreakdown {
  wads: number;
  saves: number;
  config: number;
  total: number;
}

export async function checkStorageQuota(): Promise<StorageQuotaInfo> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate();
      const usage = estimate.usage || 0;
      const quota = estimate.quota || 0;
      const available = quota - usage;
      const percentage = quota > 0 ? (usage / quota) * 100 : 0;

      return {
        usage,
        quota,
        available,
        percentage,
        supported: true,
      };
    } catch (error) {
      console.error('Error estimating storage:', error);
    }
  }

  return {
    usage: 0,
    quota: 0,
    available: 0,
    percentage: 0,
    supported: false,
  };
}

export async function getStorageBreakdown(): Promise<StorageBreakdown> {
  try {
    const db = await indexedDB.open('dwasm-db', 1);
    
    return new Promise((resolve, reject) => {
      db.onerror = () => reject(new Error('Failed to open database'));
      
      db.onsuccess = () => {
        const database = db.result;
        let wadsSize = 0;
        let savesSize = 0;
        let configSize = 0;

        const stores = ['wads', 'saves', 'config'];
        let completed = 0;

        stores.forEach(storeName => {
          if (!database.objectStoreNames.contains(storeName)) {
            completed++;
            if (completed === stores.length) {
              resolve({ wads: wadsSize, saves: savesSize, config: configSize, total: 0 });
            }
            return;
          }

          const transaction = database.transaction(storeName, 'readonly');
          const store = transaction.objectStore(storeName);
          const request = store.getAll();

          request.onsuccess = () => {
            const items = request.result;
            let storeSize = 0;

            items.forEach((item: any) => {
              // Estimate size by stringifying
              const json = JSON.stringify(item);
              storeSize += new Blob([json]).size;
              
              // Add data buffer sizes if present
              if (item.data instanceof ArrayBuffer) {
                storeSize += item.data.byteLength;
              }
            });

            if (storeName === 'wads') wadsSize = storeSize;
            if (storeName === 'saves') savesSize = storeSize;
            if (storeName === 'config') configSize = storeSize;

            completed++;
            if (completed === stores.length) {
              const total = wadsSize + savesSize + configSize;
              resolve({ wads: wadsSize, saves: savesSize, config: configSize, total });
            }
          };

          request.onerror = () => {
            completed++;
            if (completed === stores.length) {
              const total = wadsSize + savesSize + configSize;
              resolve({ wads: wadsSize, saves: savesSize, config: configSize, total });
            }
          };
        });
      };
    });
  } catch (error) {
    console.error('Error getting storage breakdown:', error);
    return { wads: 0, saves: 0, config: 0, total: 0 };
  }
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function getStorageStatus(info: StorageQuotaInfo): {
  status: 'healthy' | 'warning' | 'critical';
  message: string;
} {
  if (!info.supported) {
    return {
      status: 'warning',
      message: 'Storage quota information is not available in this browser.',
    };
  }

  if (info.percentage >= 95) {
    return {
      status: 'critical',
      message: 'Storage is almost full! Please delete some files.',
    };
  }

  if (info.percentage >= 80) {
    return {
      status: 'warning',
      message: 'Storage is running low. Consider cleaning up old saves or WAD files.',
    };
  }

  return {
    status: 'healthy',
    message: 'Storage usage is healthy.',
  };
}

export async function requestPersistentStorage(): Promise<boolean> {
  if ('storage' in navigator && 'persist' in navigator.storage) {
    try {
      const isPersisted = await navigator.storage.persist();
      console.log(`Persistent storage: ${isPersisted ? 'granted' : 'denied'}`);
      return isPersisted;
    } catch (error) {
      console.error('Error requesting persistent storage:', error);
      return false;
    }
  }
  return false;
}

export async function isPersisted(): Promise<boolean> {
  if ('storage' in navigator && 'persisted' in navigator.storage) {
    try {
      return await navigator.storage.persisted();
    } catch (error) {
      console.error('Error checking persistent storage:', error);
      return false;
    }
  }
  return false;
}
