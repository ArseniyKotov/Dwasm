// Progressive loading for large WebAssembly assets
export interface LoadProgress {
  loaded: number;
  total: number;
  percentage: number;
  stage: 'downloading' | 'compiling' | 'instantiating' | 'complete';
  message: string;
}

export type ProgressCallback = (progress: LoadProgress) => void;

export async function loadWebAssemblyProgressive(
  url: string,
  onProgress?: ProgressCallback
): Promise<WebAssembly.Module> {
  // Fetch with progress tracking
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch WASM: ${response.statusText}`);
  }

  const contentLength = response.headers.get('Content-Length');
  const total = contentLength ? parseInt(contentLength, 10) : 0;

  if (!response.body) {
    throw new Error('Response body is null');
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;

  // Download with progress
  while (true) {
    const { done, value } = await reader.read();
    
    if (done) break;
    
    chunks.push(value);
    loaded += value.length;

    if (onProgress && total > 0) {
      onProgress({
        loaded,
        total,
        percentage: (loaded / total) * 100,
        stage: 'downloading',
        message: `Downloading: ${formatBytes(loaded)} / ${formatBytes(total)}`,
      });
    }
  }

  // Combine chunks
  const wasmBytes = new Uint8Array(loaded);
  let position = 0;
  for (const chunk of chunks) {
    wasmBytes.set(chunk, position);
    position += chunk.length;
  }

  // Compile WebAssembly
  if (onProgress) {
    onProgress({
      loaded: total,
      total,
      percentage: 100,
      stage: 'compiling',
      message: 'Compiling WebAssembly module...',
    });
  }

  const module = await WebAssembly.compile(wasmBytes);

  if (onProgress) {
    onProgress({
      loaded: total,
      total,
      percentage: 100,
      stage: 'complete',
      message: 'Ready!',
    });
  }

  return module;
}

export async function loadWithStreaming(
  url: string,
  onProgress?: ProgressCallback
): Promise<WebAssembly.Module> {
  // Try streaming compilation if supported
  if (typeof WebAssembly.compileStreaming === 'function') {
    try {
      if (onProgress) {
        onProgress({
          loaded: 0,
          total: 0,
          percentage: 0,
          stage: 'downloading',
          message: 'Streaming WebAssembly module...',
        });
      }

      const module = await WebAssembly.compileStreaming(fetch(url));

      if (onProgress) {
        onProgress({
          loaded: 0,
          total: 0,
          percentage: 100,
          stage: 'complete',
          message: 'Ready!',
        });
      }

      return module;
    } catch (error) {
      console.warn('Streaming compilation failed, falling back to progressive loading:', error);
    }
  }

  // Fall back to progressive loading
  return loadWebAssemblyProgressive(url, onProgress);
}

export async function preloadAsset(
  url: string,
  type: 'wasm' | 'data' | 'script',
  onProgress?: ProgressCallback
): Promise<ArrayBuffer | WebAssembly.Module | void> {
  if (type === 'wasm') {
    return loadWithStreaming(url, onProgress);
  }

  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch ${type}: ${response.statusText}`);
  }

  const contentLength = response.headers.get('Content-Length');
  const total = contentLength ? parseInt(contentLength, 10) : 0;

  if (!response.body) {
    throw new Error('Response body is null');
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    
    if (done) break;
    
    chunks.push(value);
    loaded += value.length;

    if (onProgress && total > 0) {
      onProgress({
        loaded,
        total,
        percentage: (loaded / total) * 100,
        stage: 'downloading',
        message: `Loading ${type}: ${formatBytes(loaded)} / ${formatBytes(total)}`,
      });
    }
  }

  const bytes = new Uint8Array(loaded);
  let position = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, position);
    position += chunk.length;
  }

  if (type === 'data') {
    return bytes.buffer;
  }

  if (type === 'script') {
    // For scripts, execute them
    const scriptText = new TextDecoder().decode(bytes);
    const script = document.createElement('script');
    script.textContent = scriptText;
    document.body.appendChild(script);
  }
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export class AssetPreloader {
  private assets: Map<string, ArrayBuffer | WebAssembly.Module> = new Map();
  private loading: Map<string, Promise<ArrayBuffer | WebAssembly.Module | void>> = new Map();

  async preload(
    url: string,
    type: 'wasm' | 'data' | 'script',
    onProgress?: ProgressCallback
  ): Promise<void> {
    if (this.assets.has(url)) {
      return; // Already loaded
    }

    if (this.loading.has(url)) {
      await this.loading.get(url); // Wait for existing load
      return;
    }

    const promise = preloadAsset(url, type, onProgress);
    this.loading.set(url, promise);

    try {
      const result = await promise;
      if (result) {
        this.assets.set(url, result);
      }
    } finally {
      this.loading.delete(url);
    }
  }

  get(url: string): ArrayBuffer | WebAssembly.Module | undefined {
    return this.assets.get(url);
  }

  has(url: string): boolean {
    return this.assets.has(url);
  }

  clear(): void {
    this.assets.clear();
    this.loading.clear();
  }
}
