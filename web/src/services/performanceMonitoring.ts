/**
 * Performance Monitoring Service
 * Tracks and reports web vitals and custom performance metrics
 */

import { getConfig } from '../config/monitoring.config';

export interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta?: number;
  id?: string;
}

export interface CustomMetric {
  name: string;
  value: number;
  unit?: string;
  tags?: Record<string, string>;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private config = getConfig();
  private metrics: Map<string, CustomMetric> = new Map();

  private constructor() {}

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  /**
   * Initialize performance monitoring
   */
  public async initialize(): Promise<void> {
    if (!this.config.performanceMonitoring.enabled) {
      return;
    }

    try {
      // Track Web Vitals if enabled
      if (this.config.performanceMonitoring.reportWebVitals) {
        await this.initializeWebVitals();
      }

      // Track custom metrics
      this.trackNavigationTiming();
      this.trackResourceTiming();

      console.log('[PerformanceMonitor] Initialized successfully');
    } catch (error) {
      console.error('[PerformanceMonitor] Failed to initialize:', error);
    }
  }

  /**
   * Initialize Web Vitals tracking
   */
  private async initializeWebVitals(): Promise<void> {
    try {
      const { onCLS, onFID, onFCP, onLCP, onTTFB, onINP } = await import('web-vitals');

      onCLS((metric) => this.reportWebVital(metric));
      onFID((metric) => this.reportWebVital(metric));
      onFCP((metric) => this.reportWebVital(metric));
      onLCP((metric) => this.reportWebVital(metric));
      onTTFB((metric) => this.reportWebVital(metric));
      onINP((metric) => this.reportWebVital(metric));
    } catch (error) {
      console.warn('[PerformanceMonitor] web-vitals not available:', error);
    }
  }

  /**
   * Report Web Vital metric
   */
  private reportWebVital(metric: any): void {
    const { name, value, rating, delta, id } = metric;

    console.log(`[PerformanceMonitor] ${name}:`, {
      value: Math.round(value),
      rating,
      delta: delta ? Math.round(delta) : undefined,
      id,
    });

    // Send to analytics
    this.sendMetric({
      name,
      value,
      rating,
      delta,
      id,
    });
  }

  /**
   * Track Navigation Timing metrics
   */
  private trackNavigationTiming(): void {
    if (!window.performance || !window.performance.timing) {
      return;
    }

    window.addEventListener('load', () => {
      setTimeout(() => {
        const timing = window.performance.timing;
        const navigation = {
          'dns-lookup': timing.domainLookupEnd - timing.domainLookupStart,
          'tcp-connection': timing.connectEnd - timing.connectStart,
          'request-time': timing.responseStart - timing.requestStart,
          'response-time': timing.responseEnd - timing.responseStart,
          'dom-processing': timing.domComplete - timing.domLoading,
          'dom-content-loaded': timing.domContentLoadedEventEnd - timing.navigationStart,
          'page-load': timing.loadEventEnd - timing.navigationStart,
        };

        Object.entries(navigation).forEach(([name, value]) => {
          if (value >= 0) {
            this.recordMetric(`navigation.${name}`, value, 'ms');
          }
        });
      }, 0);
    });
  }

  /**
   * Track Resource Timing
   */
  private trackResourceTiming(): void {
    if (!window.performance || !window.performance.getEntriesByType) {
      return;
    }

    window.addEventListener('load', () => {
      setTimeout(() => {
        const resources = window.performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        
        const stats: Record<string, { count: number; totalDuration: number }> = {};

        resources.forEach((resource) => {
          const type = this.getResourceType(resource.name);
          
          if (!stats[type]) {
            stats[type] = { count: 0, totalDuration: 0 };
          }
          
          stats[type].count++;
          stats[type].totalDuration += resource.duration;
        });

        // Record statistics
        Object.entries(stats).forEach(([type, data]) => {
          this.recordMetric(`resource.${type}.count`, data.count, 'count');
          this.recordMetric(`resource.${type}.avg-duration`, data.totalDuration / data.count, 'ms');
        });
      }, 1000);
    });
  }

  /**
   * Get resource type from URL
   */
  private getResourceType(url: string): string {
    if (url.endsWith('.wasm') || url.includes('.wasm.')) return 'wasm';
    if (url.endsWith('.js') || url.includes('.js.')) return 'javascript';
    if (url.endsWith('.css')) return 'css';
    if (url.match(/\.(png|jpg|jpeg|gif|svg|ico)$/)) return 'image';
    if (url.endsWith('.data')) return 'data';
    return 'other';
  }

  /**
   * Record a custom metric
   */
  public recordMetric(name: string, value: number, unit?: string, tags?: Record<string, string>): void {
    if (!this.config.performanceMonitoring.enabled) {
      return;
    }

    const metric: CustomMetric = { name, value, unit, tags };
    this.metrics.set(name, metric);

    console.log(`[PerformanceMonitor] ${name}: ${value}${unit ? ` ${unit}` : ''}`, tags);

    // Send to analytics
    this.sendCustomMetric(metric);
  }

  /**
   * Mark timing
   */
  public mark(name: string): void {
    if (!this.config.performanceMonitoring.enabled) {
      return;
    }

    if (window.performance && window.performance.mark) {
      window.performance.mark(name);
    }
  }

  /**
   * Measure between marks
   */
  public measure(name: string, startMark: string, endMark: string): number | null {
    if (!this.config.performanceMonitoring.enabled) {
      return null;
    }

    if (window.performance && window.performance.measure) {
      try {
        window.performance.measure(name, startMark, endMark);
        const measure = window.performance.getEntriesByName(name)[0] as PerformanceMeasure;
        this.recordMetric(name, measure.duration, 'ms');
        return measure.duration;
      } catch (error) {
        console.warn(`[PerformanceMonitor] Failed to measure ${name}:`, error);
      }
    }

    return null;
  }

  /**
   * Get all recorded metrics
   */
  public getMetrics(): Map<string, CustomMetric> {
    return new Map(this.metrics);
  }

  /**
   * Clear all metrics
   */
  public clearMetrics(): void {
    this.metrics.clear();
    
    if (window.performance && window.performance.clearMarks) {
      window.performance.clearMarks();
      window.performance.clearMeasures();
    }
  }

  /**
   * Send metric to analytics service
   */
  private sendMetric(metric: PerformanceMetric): void {
    // Sample based on configuration
    if (Math.random() > this.config.performanceMonitoring.sampleRate) {
      return;
    }

    // Send to your analytics service
    // This is where you'd integrate with Google Analytics, Plausible, etc.
    
    if (this.config.analytics.enabled) {
      // Example: Send to Google Analytics 4
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', metric.name, {
          event_category: 'Web Vitals',
          value: Math.round(metric.value),
          metric_rating: metric.rating,
          non_interaction: true,
        });
      }
    }
  }

  /**
   * Send custom metric to analytics service
   */
  private sendCustomMetric(metric: CustomMetric): void {
    // Sample based on configuration
    if (Math.random() > this.config.performanceMonitoring.sampleRate) {
      return;
    }

    // Send to your analytics service
    if (this.config.analytics.enabled) {
      // Implementation depends on your analytics service
      console.log('[PerformanceMonitor] Sending metric:', metric);
    }
  }
}

// Export singleton instance
export const performanceMonitor = PerformanceMonitor.getInstance();

// Initialize on import
if (typeof window !== 'undefined') {
  performanceMonitor.initialize().catch(console.error);
}
