/**
 * PauseMenu Component - Displays pause menu overlay
 */
export class PauseMenu {
  private container: HTMLElement;
  private onResumeCallback?: () => void;
  private onSettingsCallback?: () => void;
  private onExitCallback?: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  /**
   * Set resume callback
   */
  onResume(callback: () => void): void {
    this.onResumeCallback = callback;
  }

  /**
   * Set settings callback
   */
  onSettings(callback: () => void): void {
    this.onSettingsCallback = callback;
  }

  /**
   * Set exit callback
   */
  onExit(callback: () => void): void {
    this.onExitCallback = callback;
  }

  /**
   * Render the pause menu
   */
  render(): void {
    this.container.innerHTML = `
      <div class="pause-overlay overlay">
        <div class="pause-menu">
          <h2 class="pause-title">Paused</h2>
          
          <div class="pause-buttons">
            <button class="primary" id="pause-resume-btn">
              ▶ Resume Game
            </button>
            <button class="secondary" id="pause-settings-btn">
              ⚙ Settings
            </button>
            <button class="secondary" id="pause-exit-btn">
              ← Exit to Menu
            </button>
          </div>

          <div class="pause-hint">
            Press <strong>ESC</strong> to resume
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  /**
   * Attach event listeners
   */
  private attachEventListeners(): void {
    const resumeBtn = this.container.querySelector('#pause-resume-btn');
    const settingsBtn = this.container.querySelector('#pause-settings-btn');
    const exitBtn = this.container.querySelector('#pause-exit-btn');

    if (resumeBtn && this.onResumeCallback) {
      resumeBtn.addEventListener('click', () => {
        this.hide();
        this.onResumeCallback!();
      });
    }

    if (settingsBtn && this.onSettingsCallback) {
      settingsBtn.addEventListener('click', () => {
        this.onSettingsCallback!();
      });
    }

    if (exitBtn && this.onExitCallback) {
      exitBtn.addEventListener('click', () => {
        this.hide();
        this.onExitCallback!();
      });
    }

    // ESC key handler
    const escHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.hide();
        if (this.onResumeCallback) {
          this.onResumeCallback();
        }
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  }

  /**
   * Show the pause menu
   */
  show(): void {
    this.render();
    this.container.classList.remove('hidden');
  }

  /**
   * Hide the pause menu
   */
  hide(): void {
    this.container.classList.add('hidden');
  }

  /**
   * Destroy the component
   */
  destroy(): void {
    this.container.innerHTML = '';
  }
}
