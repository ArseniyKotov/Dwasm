import { Settings } from '../types';

/**
 * SettingsPanel Component - Displays and manages game settings
 */
export class SettingsPanel {
  private container: HTMLElement;
  private settings: Settings;
  private onCloseCallback?: () => void;
  private onSettingsChangeCallback?: (settings: Settings) => void;

  constructor(container: HTMLElement, initialSettings: Settings) {
    this.container = container;
    this.settings = { ...initialSettings };
  }

  /**
   * Set close callback
   */
  onClose(callback: () => void): void {
    this.onCloseCallback = callback;
  }

  /**
   * Set settings change callback
   */
  onSettingsChange(callback: (settings: Settings) => void): void {
    this.onSettingsChangeCallback = callback;
  }

  /**
   * Render the settings panel
   */
  render(): void {
    this.container.innerHTML = `
      <div class="overlay">
        <div class="settings-panel modal">
          <h2 class="settings-title">⚙ Settings</h2>

          <div class="settings-section">
            <h3 class="settings-section-title">Audio</h3>
            
            <div class="settings-control">
              <label class="settings-label" for="sfx-volume">Sound Effects</label>
              <div class="settings-value">
                <input 
                  type="range" 
                  id="sfx-volume" 
                  class="volume-slider"
                  min="0" 
                  max="100" 
                  value="${this.settings.volume.sfx}"
                  aria-label="Sound effects volume"
                >
                <span class="volume-percentage" id="sfx-percentage">${this.settings.volume.sfx}%</span>
              </div>
            </div>

            <div class="settings-control">
              <label class="settings-label" for="music-volume">Music</label>
              <div class="settings-value">
                <input 
                  type="range" 
                  id="music-volume" 
                  class="volume-slider"
                  min="0" 
                  max="100" 
                  value="${this.settings.volume.music}"
                  aria-label="Music volume"
                >
                <span class="volume-percentage" id="music-percentage">${this.settings.volume.music}%</span>
              </div>
            </div>
          </div>

          <div class="settings-section">
            <h3 class="settings-section-title">Graphics</h3>
            
            <div class="settings-control">
              <label class="settings-label" for="resolution-select">Resolution</label>
              <div class="settings-value">
                <select id="resolution-select" class="resolution-select" aria-label="Screen resolution">
                  <option value="640x400" ${this.settings.resolution === '640x400' ? 'selected' : ''}>640 × 400</option>
                  <option value="800x600" ${this.settings.resolution === '800x600' ? 'selected' : ''}>800 × 600</option>
                  <option value="1024x768" ${this.settings.resolution === '1024x768' ? 'selected' : ''}>1024 × 768</option>
                  <option value="1280x720" ${this.settings.resolution === '1280x720' ? 'selected' : ''}>1280 × 720 (HD)</option>
                  <option value="1920x1080" ${this.settings.resolution === '1920x1080' ? 'selected' : ''}>1920 × 1080 (Full HD)</option>
                </select>
              </div>
            </div>
          </div>

          <div class="settings-section">
            <h3 class="settings-section-title">Debug</h3>
            
            <div class="settings-control">
              <label class="settings-label" for="debug-toggle">Show FPS Counter</label>
              <div class="settings-value">
                <input 
                  type="checkbox" 
                  id="debug-toggle"
                  ${this.settings.debug ? 'checked' : ''}
                  aria-label="Show FPS counter"
                >
              </div>
            </div>
          </div>

          <button class="primary settings-close" id="settings-close-btn">
            Close
          </button>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  /**
   * Attach event listeners
   */
  private attachEventListeners(): void {
    // SFX Volume
    const sfxSlider = this.container.querySelector('#sfx-volume') as HTMLInputElement;
    const sfxPercentage = this.container.querySelector('#sfx-percentage');
    if (sfxSlider && sfxPercentage) {
      sfxSlider.addEventListener('input', () => {
        const value = parseInt(sfxSlider.value);
        sfxPercentage.textContent = `${value}%`;
        this.settings.volume.sfx = value;
        this.notifySettingsChange();
      });
    }

    // Music Volume
    const musicSlider = this.container.querySelector('#music-volume') as HTMLInputElement;
    const musicPercentage = this.container.querySelector('#music-percentage');
    if (musicSlider && musicPercentage) {
      musicSlider.addEventListener('input', () => {
        const value = parseInt(musicSlider.value);
        musicPercentage.textContent = `${value}%`;
        this.settings.volume.music = value;
        this.notifySettingsChange();
      });
    }

    // Resolution
    const resolutionSelect = this.container.querySelector('#resolution-select') as HTMLSelectElement;
    if (resolutionSelect) {
      resolutionSelect.addEventListener('change', () => {
        this.settings.resolution = resolutionSelect.value;
        this.notifySettingsChange();
      });
    }

    // Debug Toggle
    const debugToggle = this.container.querySelector('#debug-toggle') as HTMLInputElement;
    if (debugToggle) {
      debugToggle.addEventListener('change', () => {
        this.settings.debug = debugToggle.checked;
        this.notifySettingsChange();
      });
    }

    // Close Button
    const closeBtn = this.container.querySelector('#settings-close-btn');
    if (closeBtn && this.onCloseCallback) {
      closeBtn.addEventListener('click', () => {
        this.hide();
        this.onCloseCallback!();
      });
    }

    // ESC key handler
    const escHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.hide();
        if (this.onCloseCallback) {
          this.onCloseCallback();
        }
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  }

  /**
   * Notify settings change
   */
  private notifySettingsChange(): void {
    if (this.onSettingsChangeCallback) {
      this.onSettingsChangeCallback(this.getSettings());
    }
  }

  /**
   * Get current settings
   */
  getSettings(): Settings {
    return { ...this.settings };
  }

  /**
   * Update settings
   */
  updateSettings(settings: Partial<Settings>): void {
    this.settings = { ...this.settings, ...settings };
  }

  /**
   * Show the settings panel
   */
  show(): void {
    this.render();
    this.container.classList.remove('hidden');
  }

  /**
   * Hide the settings panel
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
