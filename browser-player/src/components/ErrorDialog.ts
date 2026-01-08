import { AppError } from '../types';

/**
 * ErrorDialog Component - Displays error messages with recovery options
 */
export class ErrorDialog {
  private container: HTMLElement;
  private onRetryCallback?: () => void;
  private onRestartCallback?: () => void;
  private onMenuCallback?: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  /**
   * Set retry callback
   */
  onRetry(callback: () => void): void {
    this.onRetryCallback = callback;
  }

  /**
   * Set restart callback
   */
  onRestart(callback: () => void): void {
    this.onRestartCallback = callback;
  }

  /**
   * Set menu callback
   */
  onMenu(callback: () => void): void {
    this.onMenuCallback = callback;
  }

  /**
   * Show error dialog
   */
  show(error: AppError, recoveryMessage?: string): void {
    this.container.innerHTML = `
      <div class="error-overlay overlay">
        <div class="error-modal modal">
          <div class="error-icon" aria-hidden="true">⚠️</div>
          <h2 class="error-title">Error: ${error.type}</h2>
          <p class="error-message">${error.message}</p>
          
          ${error.details ? `
            <details class="error-details">
              <summary>Technical Details</summary>
              <pre>${this.escapeHtml(error.details)}</pre>
            </details>
          ` : ''}

          ${recoveryMessage ? `
            <div class="error-recovery">
              <strong>💡 Recovery Suggestion:</strong><br>
              ${recoveryMessage}
            </div>
          ` : ''}

          <div class="modal-buttons">
            ${error.recoverable && this.onRetryCallback ? `
              <button class="primary" id="error-retry-btn">
                ↻ Retry
              </button>
            ` : ''}
            ${this.onRestartCallback ? `
              <button class="secondary" id="error-restart-btn">
                ⟳ Restart
              </button>
            ` : ''}
            <button class="secondary" id="error-menu-btn">
              ← Back to Menu
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
    this.container.classList.remove('hidden');
  }

  /**
   * Attach event listeners
   */
  private attachEventListeners(): void {
    const retryBtn = this.container.querySelector('#error-retry-btn');
    const restartBtn = this.container.querySelector('#error-restart-btn');
    const menuBtn = this.container.querySelector('#error-menu-btn');

    if (retryBtn && this.onRetryCallback) {
      retryBtn.addEventListener('click', () => {
        this.hide();
        this.onRetryCallback!();
      });
    }

    if (restartBtn && this.onRestartCallback) {
      restartBtn.addEventListener('click', () => {
        this.hide();
        this.onRestartCallback!();
      });
    }

    if (menuBtn && this.onMenuCallback) {
      menuBtn.addEventListener('click', () => {
        this.hide();
        this.onMenuCallback!();
      });
    }

    // ESC key handler
    const escHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.hide();
        if (this.onMenuCallback) {
          this.onMenuCallback();
        }
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  }

  /**
   * Hide error dialog
   */
  hide(): void {
    this.container.classList.add('hidden');
  }

  /**
   * Escape HTML for safe display
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Destroy the component
   */
  destroy(): void {
    this.container.innerHTML = '';
  }
}
