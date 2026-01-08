import { PerformanceMetrics } from '../types';

/**
 * FPSCounter Component - Displays FPS and performance metrics
 */
export class FPSCounter {
  private container: HTMLElement;
  private visible = false;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  /**
   * Render the FPS counter
   */
  render(): void {
    if (!this.container.querySelector('.fps-counter')) {
      const fpsElement = document.createElement('div');
      fpsElement.className = 'fps-counter';
      fpsElement.id = 'fps-counter';
      fpsElement.setAttribute('aria-live', 'polite');
      fpsElement.setAttribute('aria-label', 'Frames per second counter');
      this.container.appendChild(fpsElement);
    }
  }

  /**
   * Update FPS display
   */
  update(metrics: PerformanceMetrics): void {
    if (!this.visible) return;

    const fpsElement = this.container.querySelector('#fps-counter');
    if (!fpsElement) return;

    let html = `FPS: ${metrics.fps}`;

    if (metrics.memoryUsage !== undefined) {
      html += ` | MEM: ${metrics.memoryUsage} MB`;
    }

    fpsElement.innerHTML = html;
  }

  /**
   * Show the FPS counter
   */
  show(): void {
    this.visible = true;
    this.render();
    const fpsElement = this.container.querySelector('#fps-counter');
    if (fpsElement) {
      (fpsElement as HTMLElement).style.display = 'block';
    }
  }

  /**
   * Hide the FPS counter
   */
  hide(): void {
    this.visible = false;
    const fpsElement = this.container.querySelector('#fps-counter');
    if (fpsElement) {
      (fpsElement as HTMLElement).style.display = 'none';
    }
  }

  /**
   * Check if visible
   */
  isVisible(): boolean {
    return this.visible;
  }

  /**
   * Destroy the component
   */
  destroy(): void {
    const fpsElement = this.container.querySelector('#fps-counter');
    if (fpsElement) {
      fpsElement.remove();
    }
  }
}
