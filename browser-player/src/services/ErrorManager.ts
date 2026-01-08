import { AppError, ErrorType } from '../types';

/**
 * ErrorManager - Handles error classification, logging, and recovery strategies
 */
export class ErrorManager {
  private errorLog: AppError[] = [];
  private errorCallback?: (error: AppError) => void;

  /**
   * Set error callback for UI updates
   */
  onError(callback: (error: AppError) => void): void {
    this.errorCallback = callback;
  }

  /**
   * Handle and classify an error
   */
  handleError(error: unknown, context?: string): AppError {
    const appError = this.classifyError(error, context);
    this.logError(appError);
    
    if (this.errorCallback) {
      this.errorCallback(appError);
    }

    return appError;
  }

  /**
   * Classify error type
   */
  private classifyError(error: unknown, context?: string): AppError {
    const timestamp = Date.now();
    let type = ErrorType.UNKNOWN;
    let message = 'An unknown error occurred';
    let details = '';
    let recoverable = false;

    if (error instanceof Error) {
      message = error.message;
      details = error.stack || '';

      // Network errors
      if (message.includes('fetch') || message.includes('network') || message.includes('HTTP error')) {
        type = ErrorType.NETWORK;
        message = 'Network error: Failed to download required files';
        recoverable = true;
      }
      // Integrity errors
      else if (message.includes('checksum') || message.includes('integrity') || message.includes('verification')) {
        type = ErrorType.INTEGRITY;
        message = 'File integrity check failed';
        recoverable = true;
      }
      // Storage errors
      else if (message.includes('IndexedDB') || message.includes('storage') || message.includes('quota')) {
        type = ErrorType.STORAGE;
        message = 'Browser storage error';
        recoverable = false;
      }
      // Engine crash
      else if (message.includes('WebAssembly') || message.includes('Module') || context === 'engine') {
        type = ErrorType.ENGINE_CRASH;
        message = 'Game engine crashed';
        recoverable = true;
      }
    } else if (typeof error === 'string') {
      message = error;
      details = context || '';
    }

    return {
      type,
      message,
      details,
      timestamp,
      recoverable
    };
  }

  /**
   * Log error to console with context
   */
  private logError(error: AppError): void {
    this.errorLog.push(error);

    console.group(`[${error.type}] ${error.message}`);
    console.error('Timestamp:', new Date(error.timestamp).toISOString());
    console.error('Recoverable:', error.recoverable);
    if (error.details) {
      console.error('Details:', error.details);
    }
    console.groupEnd();

    // Keep only last 50 errors
    if (this.errorLog.length > 50) {
      this.errorLog = this.errorLog.slice(-50);
    }
  }

  /**
   * Get recovery strategy for error type
   */
  getRecoveryStrategy(errorType: ErrorType): {
    action: 'retry' | 'restart' | 'menu' | 'none';
    message: string;
  } {
    switch (errorType) {
      case ErrorType.NETWORK:
        return {
          action: 'retry',
          message: 'Check your internet connection and try again'
        };
      
      case ErrorType.INTEGRITY:
        return {
          action: 'retry',
          message: 'Clear cache and retry download'
        };
      
      case ErrorType.ENGINE_CRASH:
        return {
          action: 'restart',
          message: 'Restart the game to recover'
        };
      
      case ErrorType.STORAGE:
        return {
          action: 'menu',
          message: 'Enable browser storage or free up space'
        };
      
      case ErrorType.BROWSER_COMPATIBILITY:
        return {
          action: 'none',
          message: 'Your browser does not support WebAssembly. Please use a modern browser.'
        };
      
      default:
        return {
          action: 'menu',
          message: 'Return to menu and try again'
        };
    }
  }

  /**
   * Check browser compatibility
   */
  checkBrowserCompatibility(): AppError | null {
    const issues: string[] = [];

    // Check WebAssembly support
    if (typeof WebAssembly === 'undefined') {
      issues.push('WebAssembly is not supported');
    }

    // Check IndexedDB support
    if (!window.indexedDB) {
      issues.push('IndexedDB is not supported');
    }

    // Check Web Crypto API
    if (!window.crypto || !window.crypto.subtle) {
      issues.push('Web Crypto API is not supported');
    }

    // Check Canvas support
    const canvas = document.createElement('canvas');
    if (!canvas.getContext) {
      issues.push('Canvas API is not supported');
    }

    // Check for Pointer Lock API
    if (!document.documentElement.requestPointerLock) {
      console.warn('Pointer Lock API is not supported - mouse controls may not work properly');
    }

    if (issues.length > 0) {
      return {
        type: ErrorType.BROWSER_COMPATIBILITY,
        message: 'Browser compatibility issues detected',
        details: issues.join(', '),
        timestamp: Date.now(),
        recoverable: false
      };
    }

    return null;
  }

  /**
   * Get all logged errors
   */
  getErrorLog(): AppError[] {
    return [...this.errorLog];
  }

  /**
   * Clear error log
   */
  clearErrorLog(): void {
    this.errorLog = [];
  }
}
