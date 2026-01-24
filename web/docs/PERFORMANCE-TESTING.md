# Performance Testing and Optimization Guide

## Overview
This document provides comprehensive guidelines for performance testing, benchmarking, and optimization of the Dwasm web hosting platform across desktop and mobile devices.

## Performance Targets

### Desktop (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
- **Frame Rate**: 60 FPS sustained
- **Initial Load Time**: < 5 seconds
- **WebAssembly Compile**: < 2 seconds
- **WAD Load (10MB)**: < 2 seconds
- **WAD Load (50MB)**: < 10 seconds
- **WAD Load (100MB)**: < 20 seconds
- **Save File Operations**: < 500ms
- **Memory Usage**: < 512MB
- **CPU Usage**: < 80% (single core)

### Mobile (iOS 13+, Android 8+)
- **Frame Rate**: 30-60 FPS (device-dependent)
- **Initial Load Time**: < 10 seconds
- **WebAssembly Compile**: < 5 seconds
- **WAD Load (10MB)**: < 5 seconds
- **WAD Load (50MB)**: < 20 seconds
- **Memory Usage**: < 256MB
- **Battery Impact**: Minimal (< 15%/hour)

## Testing Methodologies

### 1. Initial Load Time Testing

#### Desktop Testing
```javascript
// Measure initial page load
performance.mark('page-start');

window.addEventListener('load', () => {
  performance.mark('page-loaded');
  performance.measure('page-load', 'page-start', 'page-loaded');
  
  const loadTime = performance.getEntriesByName('page-load')[0].duration;
  console.log(`Page load time: ${loadTime}ms`);
});

// Measure WebAssembly initialization
performance.mark('wasm-start');
await loadWebAssembly();
performance.mark('wasm-loaded');
performance.measure('wasm-load', 'wasm-start', 'wasm-loaded');

const wasmTime = performance.getEntriesByName('wasm-load')[0].duration;
console.log(`WebAssembly load time: ${wasmTime}ms`);
```

#### Metrics to Collect
- Time to First Byte (TTFB)
- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- Time to Interactive (TTI)
- Total Blocking Time (TBT)
- Cumulative Layout Shift (CLS)

#### Tools
- Chrome DevTools Performance tab
- Lighthouse CI
- WebPageTest.org
- Real User Monitoring (RUM)

### 2. Frame Rate Testing

#### FPS Monitoring
```typescript
class FPSMonitor {
  private frames = 0;
  private lastTime = performance.now();
  private fps = 0;
  
  update() {
    this.frames++;
    const now = performance.now();
    
    if (now >= this.lastTime + 1000) {
      this.fps = Math.round((this.frames * 1000) / (now - this.lastTime));
      this.frames = 0;
      this.lastTime = now;
    }
    
    requestAnimationFrame(() => this.update());
  }
  
  getFPS(): number {
    return this.fps;
  }
}

// Usage
const monitor = new FPSMonitor();
monitor.update();

// Check FPS periodically
setInterval(() => {
  console.log(`Current FPS: ${monitor.getFPS()}`);
}, 1000);
```

#### Frame Time Analysis
```javascript
let lastFrame = performance.now();
let frameTimes = [];

function measureFrame() {
  const now = performance.now();
  const frameTime = now - lastFrame;
  frameTimes.push(frameTime);
  
  // Keep last 60 frames
  if (frameTimes.length > 60) {
    frameTimes.shift();
  }
  
  const avgFrameTime = frameTimes.reduce((a, b) => a + b) / frameTimes.length;
  const maxFrameTime = Math.max(...frameTimes);
  
  console.log(`Avg: ${avgFrameTime.toFixed(2)}ms, Max: ${maxFrameTime.toFixed(2)}ms`);
  
  lastFrame = now;
  requestAnimationFrame(measureFrame);
}

measureFrame();
```

### 3. Memory Usage Testing

#### Memory Profiling
```javascript
// Check memory usage (Chrome only)
if (performance.memory) {
  setInterval(() => {
    const used = performance.memory.usedJSHeapSize / 1024 / 1024;
    const total = performance.memory.totalJSHeapSize / 1024 / 1024;
    const limit = performance.memory.jsHeapSizeLimit / 1024 / 1024;
    
    console.log(`Memory: ${used.toFixed(2)}MB / ${total.toFixed(2)}MB (Limit: ${limit.toFixed(2)}MB)`);
  }, 5000);
}
```

#### Memory Leak Detection
```javascript
// Take heap snapshots and compare
// Use Chrome DevTools Memory profiler
// 1. Take snapshot before action
// 2. Perform action (upload WAD, play game)
// 3. Take snapshot after action
// 4. Compare snapshots for detached DOM nodes or growing arrays
```

### 4. WAD File Load Testing

#### Large File Performance
```typescript
async function testWADLoadPerformance(file: File) {
  const startTime = performance.now();
  
  // Measure read time
  const buffer = await file.arrayBuffer();
  const readTime = performance.now() - startTime;
  
  // Measure validation time
  const validateStart = performance.now();
  const result = validateWADFile(buffer);
  const validateTime = performance.now() - validateStart;
  
  // Measure IndexedDB storage time
  const storeStart = performance.now();
  await storeWADInIndexedDB(buffer);
  const storeTime = performance.now() - storeStart;
  
  console.log(`File size: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
  console.log(`Read time: ${readTime.toFixed(2)}ms`);
  console.log(`Validation time: ${validateTime.toFixed(2)}ms`);
  console.log(`Storage time: ${storeTime.toFixed(2)}ms`);
  console.log(`Total time: ${(readTime + validateTime + storeTime).toFixed(2)}ms`);
}
```

#### Batch Upload Testing
```typescript
async function testBatchUpload(files: File[]) {
  const startTime = performance.now();
  
  for (const file of files) {
    await testWADLoadPerformance(file);
  }
  
  const totalTime = performance.now() - startTime;
  console.log(`Total batch time: ${totalTime.toFixed(2)}ms`);
  console.log(`Average per file: ${(totalTime / files.length).toFixed(2)}ms`);
}
```

### 5. Save File Performance Testing

#### Save Operations
```typescript
async function testSaveOperations() {
  const metadata = createMockMetadata();
  const data = new ArrayBuffer(10000); // 10KB save file
  
  // Create save
  const createStart = performance.now();
  await saveFileManager.createSaveFile(0, 'Test Save', data, metadata, ['doom2.wad']);
  const createTime = performance.now() - createStart;
  
  // Read save
  const readStart = performance.now();
  await saveFileManager.getSaveFile(0);
  const readTime = performance.now() - readStart;
  
  // Update save
  const updateStart = performance.now();
  await saveFileManager.updateSaveFile(0, data, metadata);
  const updateTime = performance.now() - updateStart;
  
  // Delete save
  const deleteStart = performance.now();
  await saveFileManager.deleteSaveFile(0);
  const deleteTime = performance.now() - deleteStart;
  
  console.log(`Create: ${createTime.toFixed(2)}ms`);
  console.log(`Read: ${readTime.toFixed(2)}ms`);
  console.log(`Update: ${updateTime.toFixed(2)}ms`);
  console.log(`Delete: ${deleteTime.toFixed(2)}ms`);
}
```

#### Multiple Saves Testing
```typescript
async function testMultipleSaves() {
  const metadata = createMockMetadata();
  const data = new ArrayBuffer(10000);
  
  const startTime = performance.now();
  
  // Create 8 saves (max slots)
  for (let i = 0; i < 8; i++) {
    await saveFileManager.createSaveFile(i, `Save ${i}`, data, metadata, ['doom2.wad']);
  }
  
  const createAllTime = performance.now() - startTime;
  
  // Read all saves
  const readStart = performance.now();
  const slots = await saveFileManager.getSaveSlots();
  const readAllTime = performance.now() - readStart;
  
  console.log(`Create 8 saves: ${createAllTime.toFixed(2)}ms`);
  console.log(`Read 8 saves: ${readAllTime.toFixed(2)}ms`);
  console.log(`Average create: ${(createAllTime / 8).toFixed(2)}ms`);
}
```

### 6. IndexedDB Performance Testing

#### Transaction Speed
```typescript
async function testIndexedDBPerformance() {
  const db = await openDatabase();
  
  // Test write performance
  const writeStart = performance.now();
  for (let i = 0; i < 100; i++) {
    await db.put('testStore', { id: i, data: new ArrayBuffer(1000) });
  }
  const writeTime = performance.now() - writeStart;
  
  // Test read performance
  const readStart = performance.now();
  for (let i = 0; i < 100; i++) {
    await db.get('testStore', i);
  }
  const readTime = performance.now() - readStart;
  
  // Test query performance
  const queryStart = performance.now();
  const results = await db.getAll('testStore');
  const queryTime = performance.now() - queryStart;
  
  console.log(`Write 100 items: ${writeTime.toFixed(2)}ms`);
  console.log(`Read 100 items: ${readTime.toFixed(2)}ms`);
  console.log(`Query all items: ${queryTime.toFixed(2)}ms`);
}
```

### 7. WebAssembly Performance Testing

#### Compilation Time
```typescript
async function testWebAssemblyCompilation(wasmPath: string) {
  // Test streaming compilation
  const streamStart = performance.now();
  const streamResponse = await fetch(wasmPath);
  const streamResult = await WebAssembly.instantiateStreaming(streamResponse);
  const streamTime = performance.now() - streamStart;
  
  // Test standard compilation
  const standardStart = performance.now();
  const standardResponse = await fetch(wasmPath);
  const buffer = await standardResponse.arrayBuffer();
  const standardResult = await WebAssembly.instantiate(buffer);
  const standardTime = performance.now() - standardStart;
  
  console.log(`Streaming compilation: ${streamTime.toFixed(2)}ms`);
  console.log(`Standard compilation: ${standardTime.toFixed(2)}ms`);
  console.log(`Improvement: ${((standardTime - streamTime) / standardTime * 100).toFixed(2)}%`);
}
```

#### Runtime Performance
```typescript
async function testWebAssemblyRuntime() {
  // Test function call overhead
  const iterations = 1000000;
  
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    // Call WebAssembly function
    wasmModule.testFunction(i);
  }
  const elapsed = performance.now() - start;
  
  console.log(`${iterations} calls in ${elapsed.toFixed(2)}ms`);
  console.log(`Average call time: ${(elapsed / iterations * 1000).toFixed(3)}μs`);
}
```

### 8. Network Performance Testing

#### CDN Response Time
```typescript
async function testCDNPerformance(assetUrls: string[]) {
  for (const url of assetUrls) {
    const start = performance.now();
    
    try {
      const response = await fetch(url);
      const data = await response.blob();
      const elapsed = performance.now() - start;
      
      console.log(`${url}:`);
      console.log(`  Time: ${elapsed.toFixed(2)}ms`);
      console.log(`  Size: ${(data.size / 1024).toFixed(2)}KB`);
      console.log(`  Speed: ${(data.size / 1024 / (elapsed / 1000)).toFixed(2)}KB/s`);
    } catch (error) {
      console.error(`Failed to load ${url}:`, error);
    }
  }
}
```

#### Caching Effectiveness
```typescript
async function testCaching(url: string) {
  // First load (no cache)
  performance.clearResourceTimings();
  const firstStart = performance.now();
  await fetch(url);
  const firstTime = performance.now() - firstStart;
  
  // Second load (cached)
  const secondStart = performance.now();
  await fetch(url);
  const secondTime = performance.now() - secondStart;
  
  console.log(`First load: ${firstTime.toFixed(2)}ms`);
  console.log(`Cached load: ${secondTime.toFixed(2)}ms`);
  console.log(`Cache speedup: ${(firstTime / secondTime).toFixed(2)}x`);
}
```

### 9. Mobile Performance Testing

#### Touch Latency
```typescript
class TouchLatencyTester {
  private touchStart: number = 0;
  private latencies: number[] = [];
  
  init() {
    document.addEventListener('touchstart', (e) => {
      this.touchStart = performance.now();
    });
    
    document.addEventListener('touchend', (e) => {
      const latency = performance.now() - this.touchStart;
      this.latencies.push(latency);
      
      if (this.latencies.length > 100) {
        this.latencies.shift();
      }
      
      const avg = this.latencies.reduce((a, b) => a + b) / this.latencies.length;
      console.log(`Touch latency: ${latency.toFixed(2)}ms (avg: ${avg.toFixed(2)}ms)`);
    });
  }
}
```

#### Battery Impact Testing
```typescript
// Use Battery Status API (if available)
async function monitorBatteryImpact() {
  if ('getBattery' in navigator) {
    const battery = await (navigator as any).getBattery();
    
    const initialLevel = battery.level;
    const startTime = Date.now();
    
    setInterval(() => {
      const currentLevel = battery.level;
      const elapsed = (Date.now() - startTime) / 1000 / 60; // minutes
      const drain = (initialLevel - currentLevel) * 100;
      const drainRate = drain / elapsed;
      
      console.log(`Battery drain: ${drain.toFixed(2)}% in ${elapsed.toFixed(2)} minutes`);
      console.log(`Drain rate: ${drainRate.toFixed(2)}%/minute`);
    }, 60000); // Check every minute
  }
}
```

## Performance Optimization Techniques

### 1. WebAssembly Optimization
- Use streaming compilation when available
- Pre-compile modules during service worker installation
- Split large modules into smaller chunks
- Use WebAssembly SIMD when supported
- Enable threading for CPU-intensive tasks

### 2. Asset Loading Optimization
- Compress assets with Brotli/gzip
- Use CDN for static assets
- Implement progressive loading
- Lazy load non-critical resources
- Use HTTP/2 server push

### 3. Memory Optimization
- Limit WAD file size (100MB max)
- Implement LRU cache for textures
- Use typed arrays for binary data
- Release unused resources promptly
- Monitor memory usage and trigger GC hints

### 4. Rendering Optimization
- Use hardware-accelerated canvas
- Implement dirty rectangle rendering
- Batch canvas operations
- Use requestAnimationFrame for animations
- Implement frame skipping for low-end devices

### 5. Storage Optimization
- Use IndexedDB for large binary data
- Compress save files before storage
- Implement storage quota monitoring
- Clean up old saves automatically
- Use transactions for batch operations

## Performance Testing Schedule

### Development
- Run unit tests on every commit
- Run performance tests weekly
- Profile memory usage monthly

### Pre-Release
- Full performance audit
- Test on target devices
- Load testing with large files
- Stress testing with multiple saves
- Network throttling tests

### Post-Release
- Monitor Real User Metrics (RUM)
- Track Core Web Vitals
- Analyze crash reports
- Review performance regression

## Performance Benchmarks

### Baseline Results (Desktop - Chrome 90, i5-8250U, 8GB RAM)
```
Initial Load: 3.2s
WebAssembly Compile: 1.8s
WAD Load (10MB): 1.5s
WAD Load (50MB): 8.2s
Save Create: 245ms
Save Read: 89ms
Average FPS: 60
Memory Usage: 380MB
```

### Mobile Results (iPhone 12, Safari 14)
```
Initial Load: 5.8s
WebAssembly Compile: 3.2s
WAD Load (10MB): 3.1s
WAD Load (50MB): 15.4s
Save Create: 420ms
Save Read: 156ms
Average FPS: 60
Memory Usage: 215MB
```

### Mobile Results (Samsung Galaxy S21, Chrome 90)
```
Initial Load: 4.5s
WebAssembly Compile: 2.5s
WAD Load (10MB): 2.3s
WAD Load (50MB): 11.2s
Save Create: 350ms
Save Read: 125ms
Average FPS: 60
Memory Usage: 290MB
```

## Performance Regression Detection

### Automated Checks
- Compare current metrics vs. baseline
- Alert on > 10% regression
- Block PRs with significant regression
- Generate performance reports

### Metrics to Track
- Initial load time
- FPS consistency
- Memory usage
- File operation times
- Network request times

## Reporting Performance Issues

When reporting performance issues, include:

1. Browser and version
2. Device specifications
3. Network conditions
4. Reproduction steps
5. Performance timeline
6. Memory snapshot
7. Console logs
8. Comparison with baseline

## Tools and Resources

### Browser DevTools
- Chrome DevTools Performance
- Firefox Performance Tools
- Safari Web Inspector
- Edge DevTools

### Online Tools
- Lighthouse
- WebPageTest
- GTmetrix
- Pingdom

### Libraries
- stats.js (FPS monitoring)
- perfume.js (Web Vitals)
- web-vitals library

Last Updated: January 2026
