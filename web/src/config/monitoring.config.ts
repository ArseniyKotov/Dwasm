/**
 * Error Tracking and Monitoring Configuration
 * This file provides configuration for error tracking services
 * Supports Sentry, LogRocket, and custom error tracking
 */

export interface ErrorTrackingConfig {
  enabled: boolean;
  service: 'sentry' | 'logrocket' | 'custom';
  dsn?: string;
  environment: 'development' | 'staging' | 'production';
  sampleRate: number;
  tracesSampleRate: number;
  replaysSessionSampleRate: number;
  replaysOnErrorSampleRate: number;
}

export interface MonitoringConfig {
  errorTracking: ErrorTrackingConfig;
  performanceMonitoring: {
    enabled: boolean;
    sampleRate: number;
    reportWebVitals: boolean;
  };
  analytics: {
    enabled: boolean;
    service: 'ga4' | 'plausible' | 'custom';
    trackingId?: string;
  };
}

// Default configuration
export const defaultConfig: MonitoringConfig = {
  errorTracking: {
    enabled: true,
    service: 'sentry',
    // dsn: 'YOUR_SENTRY_DSN_HERE', // Set via environment variable
    environment: (import.meta.env.MODE || 'development') as any,
    sampleRate: 1.0,
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  },
  performanceMonitoring: {
    enabled: true,
    sampleRate: 0.5,
    reportWebVitals: true,
  },
  analytics: {
    enabled: true,
    service: 'plausible',
    // trackingId: 'YOUR_TRACKING_ID_HERE', // Set via environment variable
  },
};

// Environment-specific overrides
export const getConfig = (): MonitoringConfig => {
  const env = import.meta.env.MODE || 'development';
  
  if (env === 'development') {
    return {
      ...defaultConfig,
      errorTracking: {
        ...defaultConfig.errorTracking,
        enabled: false, // Disable in development
      },
      analytics: {
        ...defaultConfig.analytics,
        enabled: false, // Disable in development
      },
    };
  }
  
  if (env === 'staging') {
    return {
      ...defaultConfig,
      errorTracking: {
        ...defaultConfig.errorTracking,
        environment: 'staging',
        sampleRate: 1.0, // Track all errors in staging
      },
      performanceMonitoring: {
        ...defaultConfig.performanceMonitoring,
        sampleRate: 1.0, // Monitor all sessions in staging
      },
    };
  }
  
  // Production configuration
  return defaultConfig;
};
