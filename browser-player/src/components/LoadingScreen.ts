import { LoadingProgress } from '../types';

/**
 * LoadingScreen Component - Displays loading progress
 */
export class LoadingScreen {
  private container: HTMLElement;
  private progressBar?: HTMLElement;
  private messageElement?: HTMLElement;
  private phaseElements: Map<string, HTMLElement> = new Map();

  constructor(container: HTMLElement) {
    this.container = container;
  }

  /**
   * Render the loading screen
   */
  render(gameName: string): void {
    this.container.innerHTML = `
      <div class="loading-overlay overlay">
        <div class="loading-content">
          <h2 class="loading-title">Loading ${gameName}</h2>
          
          <div class="loading-spinner spinner"></div>
          
          <div class="loading-progress">
            <div class="progress-bar">
              <div class="progress-bar-fill" id="loading-progress-fill" style="width: 0%">
                <span id="loading-progress-percent">0%</span>
              </div>
            </div>
          </div>
          
          <div class="loading-message" id="loading-message">
            Initializing...
          </div>

          <div class="loading-phase">
            <div class="phase-item" id="phase-download">
              <div class="phase-icon">⬇️</div>
              <div class="phase-label">Download</div>
            </div>
            <div class="phase-item" id="phase-verify">
              <div class="phase-icon">✓</div>
              <div class="phase-label">Verify</div>
            </div>
            <div class="phase-item" id="phase-mount">
              <div class="phase-icon">💾</div>
              <div class="phase-label">Mount</div>
            </div>
            <div class="phase-item" id="phase-initialize">
              <div class="phase-icon">🚀</div>
              <div class="phase-label">Initialize</div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Cache DOM elements
    this.progressBar = this.container.querySelector('#loading-progress-fill') as HTMLElement;
    this.messageElement = this.container.querySelector('#loading-message') as HTMLElement;
    
    this.phaseElements.set('download', this.container.querySelector('#phase-download') as HTMLElement);
    this.phaseElements.set('verify', this.container.querySelector('#phase-verify') as HTMLElement);
    this.phaseElements.set('mount', this.container.querySelector('#phase-mount') as HTMLElement);
    this.phaseElements.set('initialize', this.container.querySelector('#phase-initialize') as HTMLElement);
  }

  /**
   * Update loading progress
   */
  updateProgress(progress: LoadingProgress): void {
    // Update progress bar
    if (this.progressBar) {
      this.progressBar.style.width = `${progress.percent}%`;
      
      const percentElement = this.progressBar.querySelector('#loading-progress-percent');
      if (percentElement) {
        percentElement.textContent = `${Math.round(progress.percent)}%`;
      }
    }

    // Update message
    if (this.messageElement) {
      this.messageElement.textContent = progress.message;
    }

    // Update phase indicators
    this.updatePhaseIndicators(progress.phase, progress.percent);
  }

  /**
   * Update phase indicators
   */
  private updatePhaseIndicators(currentPhase: string, percent: number): void {
    const phases = ['download', 'verify', 'mount', 'initialize'];
    const currentIndex = phases.indexOf(currentPhase);

    phases.forEach((phase, index) => {
      const element = this.phaseElements.get(phase);
      if (!element) return;

      // Clear all states
      element.classList.remove('active', 'complete');

      if (index < currentIndex) {
        // Completed phases
        element.classList.add('complete');
      } else if (index === currentIndex) {
        // Current phase
        if (percent >= 100) {
          element.classList.add('complete');
        } else {
          element.classList.add('active');
        }
      }
    });
  }

  /**
   * Show the loading screen
   */
  show(): void {
    this.container.classList.remove('hidden');
  }

  /**
   * Hide the loading screen
   */
  hide(): void {
    this.container.classList.add('hidden');
  }

  /**
   * Destroy the component
   */
  destroy(): void {
    this.container.innerHTML = '';
    this.phaseElements.clear();
  }
}
