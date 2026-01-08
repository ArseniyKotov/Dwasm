import { WADCacheEntry, LoadingProgress } from '../types';

/**
 * AssetManager - Handles downloading, caching, and verification of game assets
 */
export class AssetManager {
  private static readonly DB_NAME = 'DoomBrowserPlayer';
  private static readonly DB_VERSION = 1;
  private static readonly STORE_NAME = 'wadFiles';
  private static readonly MAX_RETRIES = 3;
  private static readonly RETRY_DELAY_MS = 1000;

  private db: IDBDatabase | null = null;
  private progressCallback?: (progress: LoadingProgress) => void;

  /**
   * Initialize IndexedDB
   */
  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(AssetManager.DB_NAME, AssetManager.DB_VERSION);

      request.onerror = () => reject(new Error('Failed to open IndexedDB'));

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(AssetManager.STORE_NAME)) {
          const store = db.createObjectStore(AssetManager.STORE_NAME, { keyPath: 'filename' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('checksum', 'checksum', { unique: false });
        }
      };
    });
  }

  /**
   * Set progress callback
   */
  onProgress(callback: (progress: LoadingProgress) => void): void {
    this.progressCallback = callback;
  }

  /**
   * Load IWAD file - checks cache first, then downloads if needed
   */
  async loadIWAD(url: string, filename: string, expectedChecksum: string, expectedSize: number): Promise<ArrayBuffer> {
    // Check cache first
    const cached = await this.getCachedWAD(filename);
    if (cached && cached.checksum === expectedChecksum) {
      this.reportProgress('download', 100, `Loaded ${filename} from cache`);
      return cached.data;
    }

    // Download with retry mechanism
    const data = await this.downloadWithRetry(url, filename, expectedSize);

    // Verify checksum
    this.reportProgress('verify', 0, 'Verifying file integrity...');
    const actualChecksum = await this.calculateSHA256(data);
    
    if (actualChecksum !== expectedChecksum) {
      throw new Error(`Checksum mismatch for ${filename}. Expected: ${expectedChecksum}, Got: ${actualChecksum}`);
    }
    
    this.reportProgress('verify', 100, 'Verification complete');

    // Cache the file
    await this.cacheWAD(filename, data, actualChecksum, expectedSize);

    return data;
  }

  /**
   * Download file with exponential backoff retry
   */
  private async downloadWithRetry(url: string, filename: string, expectedSize: number): Promise<ArrayBuffer> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= AssetManager.MAX_RETRIES; attempt++) {
      try {
        this.reportProgress('download', 0, `Downloading ${filename} (Attempt ${attempt}/${AssetManager.MAX_RETRIES})...`);
        return await this.downloadFile(url, expectedSize);
      } catch (error) {
        lastError = error as Error;
        console.error(`Download attempt ${attempt} failed:`, error);

        if (attempt < AssetManager.MAX_RETRIES) {
          const delay = AssetManager.RETRY_DELAY_MS * Math.pow(2, attempt - 1);
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`Failed to download ${filename} after ${AssetManager.MAX_RETRIES} attempts: ${lastError?.message}`);
  }

  /**
   * Download file with progress tracking
   */
  private async downloadFile(url: string, expectedSize: number): Promise<ArrayBuffer> {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    const chunks: Uint8Array[] = [];
    let receivedLength = 0;

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) break;

      chunks.push(value);
      receivedLength += value.length;

      const percent = expectedSize > 0 ? (receivedLength / expectedSize) * 100 : 0;
      this.reportProgress('download', percent, `Downloading... ${this.formatBytes(receivedLength)} / ${this.formatBytes(expectedSize)}`);
    }

    // Combine chunks into single ArrayBuffer
    const allChunks = new Uint8Array(receivedLength);
    let position = 0;
    for (const chunk of chunks) {
      allChunks.set(chunk, position);
      position += chunk.length;
    }

    return allChunks.buffer;
  }

  /**
   * Calculate SHA-256 checksum using Web Crypto API
   */
  private async calculateSHA256(data: ArrayBuffer): Promise<string> {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Cache WAD file in IndexedDB
   */
  private async cacheWAD(filename: string, data: ArrayBuffer, checksum: string, size: number): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([AssetManager.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(AssetManager.STORE_NAME);

      const entry: WADCacheEntry = {
        filename,
        data,
        checksum,
        timestamp: Date.now(),
        size
      };

      const request = store.put(entry);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to cache WAD file'));
    });
  }

  /**
   * Get cached WAD file from IndexedDB
   */
  private async getCachedWAD(filename: string): Promise<WADCacheEntry | null> {
    if (!this.db) {
      return null;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([AssetManager.STORE_NAME], 'readonly');
      const store = transaction.objectStore(AssetManager.STORE_NAME);
      const request = store.get(filename);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(new Error('Failed to retrieve cached WAD'));
    });
  }

  /**
   * Clear all cached files
   */
  async clearCache(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([AssetManager.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(AssetManager.STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to clear cache'));
    });
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<{ count: number; totalSize: number }> {
    if (!this.db) {
      return { count: 0, totalSize: 0 };
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([AssetManager.STORE_NAME], 'readonly');
      const store = transaction.objectStore(AssetManager.STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const entries = request.result as WADCacheEntry[];
        const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
        resolve({ count: entries.length, totalSize });
      };

      request.onerror = () => reject(new Error('Failed to get cache stats'));
    });
  }

  /**
   * Report progress to callback
   */
  private reportProgress(phase: LoadingProgress['phase'], percent: number, message: string): void {
    if (this.progressCallback) {
      this.progressCallback({ phase, percent: Math.min(100, Math.max(0, percent)), message });
    }
  }

  /**
   * Sleep for specified milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Format bytes to human-readable string
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  }
}
