import { PerformanceMetrics } from '../types';

/**
 * PerformanceMonitor - Tracks FPS, memory usage, and load times
 */
export class PerformanceMonitor {
  private fps = 0;
  private frameCount = 0;
  private lastFrameTime = 0;
  private lastFpsUpdate = 0;
  private rafId: number | null = null;
  private metrics: PerformanceMetrics = {
    fps: 0,
    loadTimes: {}
  };
  private metricsCallback?: (metrics: PerformanceMetrics) => void;
  private phaseStartTimes: Map<string, number> = new Map();

  /**
   * Start monitoring performance
   */
  start(): void {
    this.lastFrameTime = performance.now();
    this.lastFpsUpdate = this.lastFrameTime;
    this.frameCount = 0;
    this.measureFrame();
  }

  /**
   * Stop monitoring performance
   */
  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Set metrics callback
   */
  onMetricsUpdate(callback: (metrics: PerformanceMetrics) => void): void {
    this.metricsCallback = callback;
  }

  /**
   * Measure frame time and calculate FPS
   */
  private measureFrame = (): void => {
    const currentTime = performance.now();
    this.frameCount++;

    // Update FPS every second
    if (currentTime >= this.lastFpsUpdate + 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastFpsUpdate));
      this.frameCount = 0;
      this.lastFpsUpdate = currentTime;

      // Update metrics
      this.metrics.fps = this.fps;
      this.updateMemoryUsage();
      this.notifyMetricsUpdate();
    }

    this.lastFrameTime = currentTime;
    this.rafId = requestAnimationFrame(this.measureFrame);
  };

  /**
   * Update memory usage (if available)
   */
  private updateMemoryUsage(): void {
    // @ts-ignore - performance.memory is not standard but available in Chrome
    if (performance.memory) {
      // @ts-ignore
      this.metrics.memoryUsage = Math.round(performance.memory.usedJSHeapSize / 1048576); // MB
    }
  }

  /**
   * Start timing a loading phase
   */
  startPhase(phase: 'download' | 'verification' | 'initialization'): void {
    this.phaseStartTimes.set(phase, performance.now());
  }

  /**
   * End timing a loading phase
   */
  endPhase(phase: 'download' | 'verification' | 'initialization'): void {
    const startTime = this.phaseStartTimes.get(phase);
    if (startTime !== undefined) {
      const duration = performance.now() - startTime;
      
      switch (phase) {
        case 'download':
          this.metrics.loadTimes.download = Math.round(duration);
          break;
        case 'verification':
          this.metrics.loadTimes.verification = Math.round(duration);
          break;
        case 'initialization':
          this.metrics.loadTimes.initialization = Math.round(duration);
          break;
      }

      this.phaseStartTimes.delete(phase);
      this.notifyMetricsUpdate();
    }
  }

  /**
   * Get current metrics
   */
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Notify callback of metrics update
   */
  private notifyMetricsUpdate(): void {
    if (this.metricsCallback) {
      this.metricsCallback(this.getMetrics());
    }
  }

  /**
   * Get formatted performance report
   */
  getReport(): string {
    const lines: string[] = [
      '=== Performance Report ===',
      `FPS: ${this.metrics.fps}`,
    ];

    if (this.metrics.memoryUsage !== undefined) {
      lines.push(`Memory: ${this.metrics.memoryUsage} MB`);
    }

    if (Object.keys(this.metrics.loadTimes).length > 0) {
      lines.push('Load Times:');
      if (this.metrics.loadTimes.download) {
        lines.push(`  Download: ${this.metrics.loadTimes.download}ms`);
      }
      if (this.metrics.loadTimes.verification) {
        lines.push(`  Verification: ${this.metrics.loadTimes.verification}ms`);
      }
      if (this.metrics.loadTimes.initialization) {
        lines.push(`  Initialization: ${this.metrics.loadTimes.initialization}ms`);
      }
    }

    return lines.join('\n');
  }

  /**
   * Reset all metrics
   */
  reset(): void {
    this.fps = 0;
    this.frameCount = 0;
    this.metrics = {
      fps: 0,
      loadTimes: {}
    };
    this.phaseStartTimes.clear();
  }
}
