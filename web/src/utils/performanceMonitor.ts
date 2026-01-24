// Performance monitoring and quality adjustment
export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  dropped: number;
  stability: 'stable' | 'unstable' | 'poor';
}

export interface QualitySettings {
  resolution: number; // 0.5 to 1.0
  filtering: 'nearest' | 'linear';
  renderMode: 'software' | 'webgl';
  shadows: boolean;
  particles: boolean;
}

export type QualityPreset = 'ultra' | 'high' | 'medium' | 'low' | 'potato';

const QUALITY_PRESETS: Record<QualityPreset, QualitySettings> = {
  ultra: {
    resolution: 1.0,
    filtering: 'linear',
    renderMode: 'webgl',
    shadows: true,
    particles: true,
  },
  high: {
    resolution: 1.0,
    filtering: 'linear',
    renderMode: 'webgl',
    shadows: true,
    particles: false,
  },
  medium: {
    resolution: 0.85,
    filtering: 'linear',
    renderMode: 'webgl',
    shadows: false,
    particles: false,
  },
  low: {
    resolution: 0.7,
    filtering: 'nearest',
    renderMode: 'software',
    shadows: false,
    particles: false,
  },
  potato: {
    resolution: 0.5,
    filtering: 'nearest',
    renderMode: 'software',
    shadows: false,
    particles: false,
  },
};

export class PerformanceMonitor {
  private frameCount = 0;
  private lastTime = 0;
  private fps = 60;
  private frameTimes: number[] = [];
  private droppedFrames = 0;
  private callbacks: Array<(metrics: PerformanceMetrics) => void> = [];
  private animationFrameId: number | null = null;
  private readonly targetFps = 60;
  private readonly frameTimeWindow = 60; // Track last 60 frames

  constructor() {
    this.lastTime = performance.now();
  }

  start(): void {
    if (this.animationFrameId !== null) return;
    this.measure();
  }

  stop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private measure = (): void => {
    const now = performance.now();
    const delta = now - this.lastTime;

    this.frameTimes.push(delta);
    if (this.frameTimes.length > this.frameTimeWindow) {
      this.frameTimes.shift();
    }

    this.frameCount++;

    // Update FPS every second
    if (delta >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / delta);
      
      // Check for dropped frames
      const expectedFrames = Math.floor(delta / (1000 / this.targetFps));
      if (this.frameCount < expectedFrames * 0.9) {
        this.droppedFrames++;
      }

      this.frameCount = 0;
      this.lastTime = now;

      // Notify listeners
      const metrics = this.getMetrics();
      this.callbacks.forEach(cb => cb(metrics));
    }

    this.animationFrameId = requestAnimationFrame(this.measure);
  };

  getMetrics(): PerformanceMetrics {
    const avgFrameTime = this.frameTimes.length > 0
      ? this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length
      : 16.67;

    let stability: PerformanceMetrics['stability'] = 'stable';
    if (this.fps < 30) {
      stability = 'poor';
    } else if (this.fps < 50 || this.droppedFrames > 5) {
      stability = 'unstable';
    }

    return {
      fps: this.fps,
      frameTime: avgFrameTime,
      dropped: this.droppedFrames,
      stability,
    };
  }

  onMetricsUpdate(callback: (metrics: PerformanceMetrics) => void): () => void {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  reset(): void {
    this.frameCount = 0;
    this.fps = 60;
    this.frameTimes = [];
    this.droppedFrames = 0;
    this.lastTime = performance.now();
  }

  suggestQualityAdjustment(currentPreset: QualityPreset): {
    shouldAdjust: boolean;
    suggestedPreset: QualityPreset;
    reason: string;
  } {
    const metrics = this.getMetrics();
    const presets: QualityPreset[] = ['ultra', 'high', 'medium', 'low', 'potato'];
    const currentIndex = presets.indexOf(currentPreset);

    if (metrics.stability === 'poor' && currentIndex < presets.length - 1) {
      return {
        shouldAdjust: true,
        suggestedPreset: presets[currentIndex + 1],
        reason: `Poor performance detected (${metrics.fps} FPS). Lowering quality may improve gameplay.`,
      };
    }

    if (metrics.stability === 'unstable' && currentIndex < presets.length - 1) {
      return {
        shouldAdjust: true,
        suggestedPreset: presets[currentIndex + 1],
        reason: `Unstable framerate detected. Consider lowering quality for smoother gameplay.`,
      };
    }

    if (metrics.stability === 'stable' && metrics.fps >= 58 && currentIndex > 0) {
      return {
        shouldAdjust: false,
        suggestedPreset: presets[currentIndex - 1],
        reason: `Excellent performance! You could try higher quality settings.`,
      };
    }

    return {
      shouldAdjust: false,
      suggestedPreset: currentPreset,
      reason: 'Performance is acceptable.',
    };
  }
}

export function getQualityPreset(preset: QualityPreset): QualitySettings {
  return { ...QUALITY_PRESETS[preset] };
}

export function applyQualitySettings(canvas: HTMLCanvasElement, settings: QualitySettings): void {
  // Apply resolution scaling
  const baseWidth = 640;
  const baseHeight = 480;
  canvas.width = Math.floor(baseWidth * settings.resolution);
  canvas.height = Math.floor(baseHeight * settings.resolution);
  
  // Apply CSS for proper display
  canvas.style.imageRendering = settings.filtering === 'nearest' ? 'pixelated' : 'auto';
  
  // For WebGL context, apply filtering
  const context = canvas.getContext('webgl') || canvas.getContext('webgl2');
  if (context && context instanceof WebGLRenderingContext) {
    // These settings would be applied when textures are created
    console.log('[Performance] Applied quality settings:', settings);
  }
}
