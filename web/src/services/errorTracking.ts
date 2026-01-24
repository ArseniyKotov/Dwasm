/**
 * Error Tracking Service
 * Provides a unified interface for error tracking across different services
 */

import { getConfig } from '../config/monitoring.config';

export interface ErrorContext {
  userId?: string;
  sessionId?: string;
  tags?: Record<string, string>;
  extra?: Record<string, any>;
  level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
}

export class ErrorTracker {
  private static instance: ErrorTracker;
  private config = getConfig();
  private initialized = false;

  private constructor() {}

  public static getInstance(): ErrorTracker {
    if (!ErrorTracker.instance) {
      ErrorTracker.instance = new ErrorTracker();
    }
    return ErrorTracker.instance;
  }

  /**
   * Initialize error tracking
   */
  public async initialize(): Promise<void> {
    if (this.initialized || !this.config.errorTracking.enabled) {
      return;
    }

    try {
      switch (this.config.errorTracking.service) {
        case 'sentry':
          await this.initializeSentry();
          break;
        case 'logrocket':
          await this.initializeLogRocket();
          break;
        case 'custom':
          await this.initializeCustom();
          break;
      }
      this.initialized = true;
      console.log('[ErrorTracker] Initialized successfully');
    } catch (error) {
      console.error('[ErrorTracker] Failed to initialize:', error);
    }
  }

  /**
   * Initialize Sentry
   */
  private async initializeSentry(): Promise<void> {
    const dsn = import.meta.env.VITE_SENTRY_DSN || this.config.errorTracking.dsn;
    
    if (!dsn) {
      console.warn('[ErrorTracker] Sentry DSN not configured');
      return;
    }

    // Dynamic import to avoid bundling if not used
    const Sentry = await import('@sentry/react');
    
    Sentry.init({
      dsn,
      environment: this.config.errorTracking.environment,
      sampleRate: this.config.errorTracking.sampleRate,
      tracesSampleRate: this.config.errorTracking.tracesSampleRate,
      integrations: [
        new Sentry.BrowserTracing(),
        new Sentry.Replay({
          maskAllText: true,
          blockAllMedia: true,
        }),
      ],
      replaysSessionSampleRate: this.config.errorTracking.replaysSessionSampleRate,
      replaysOnErrorSampleRate: this.config.errorTracking.replaysOnErrorSampleRate,
      beforeSend(event) {
        // Filter out errors we don't want to track
        if (event.exception?.values?.[0]?.value?.includes('ResizeObserver')) {
          return null;
        }
        return event;
      },
    });
  }

  /**
   * Initialize LogRocket
   */
  private async initializeLogRocket(): Promise<void> {
    const appId = import.meta.env.VITE_LOGROCKET_APP_ID;
    
    if (!appId) {
      console.warn('[ErrorTracker] LogRocket App ID not configured');
      return;
    }

    // Dynamic import
    const LogRocket = await import('logrocket');
    
    LogRocket.init(appId, {
      release: import.meta.env.VITE_APP_VERSION || '1.0.0',
      console: {
        shouldAggregateConsoleErrors: true,
      },
    });
  }

  /**
   * Initialize custom error tracking
   */
  private async initializeCustom(): Promise<void> {
    // Implement custom error tracking logic
    window.addEventListener('error', (event) => {
      this.logError(event.error, {
        tags: { type: 'uncaught' },
        extra: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.logError(event.reason, {
        tags: { type: 'unhandled-promise' },
      });
    });
  }

  /**
   * Log an error
   */
  public logError(error: Error | string, context?: ErrorContext): void {
    if (!this.config.errorTracking.enabled) {
      return;
    }

    const errorMessage = typeof error === 'string' ? error : error.message;
    const errorStack = error instanceof Error ? error.stack : undefined;

    // Log to console in development
    if (this.config.errorTracking.environment === 'development') {
      console.error('[ErrorTracker]', errorMessage, errorStack, context);
      return;
    }

    // Send to error tracking service
    try {
      this.sendError(error, context);
    } catch (e) {
      console.error('[ErrorTracker] Failed to send error:', e);
    }
  }

  /**
   * Log a message
   */
  public logMessage(message: string, context?: ErrorContext): void {
    if (!this.config.errorTracking.enabled) {
      return;
    }

    console.log('[ErrorTracker]', message, context);
    
    // Send to tracking service if needed
    if (context?.level === 'error' || context?.level === 'fatal') {
      this.sendError(new Error(message), context);
    }
  }

  /**
   * Set user context
   */
  public setUser(userId: string, email?: string, username?: string): void {
    if (!this.initialized || !this.config.errorTracking.enabled) {
      return;
    }

    // Implementation depends on the service
    console.log('[ErrorTracker] User set:', userId);
  }

  /**
   * Add breadcrumb
   */
  public addBreadcrumb(message: string, data?: Record<string, any>): void {
    if (!this.initialized || !this.config.errorTracking.enabled) {
      return;
    }

    console.log('[ErrorTracker] Breadcrumb:', message, data);
  }

  /**
   * Send error to tracking service
   */
  private sendError(error: Error | string, context?: ErrorContext): void {
    // This would send to your error tracking service
    // Implementation depends on the service being used
    
    const payload = {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      environment: this.config.errorTracking.environment,
      ...context,
    };

    // In a real implementation, you would send this to your backend
    console.log('[ErrorTracker] Would send error:', payload);
  }
}

// Export singleton instance
export const errorTracker = ErrorTracker.getInstance();

// Initialize on import
if (typeof window !== 'undefined') {
  errorTracker.initialize().catch(console.error);
}
