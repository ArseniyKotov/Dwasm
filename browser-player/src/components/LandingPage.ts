import { GAME_CATALOG } from '../config/gameCatalog';
import { GameMetadata } from '../types';

/**
 * LandingPage Component - Displays game selection interface
 */
export class LandingPage {
  private container: HTMLElement;
  private onGameSelectCallback?: (game: GameMetadata) => void;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  /**
   * Set game selection callback
   */
  onGameSelect(callback: (game: GameMetadata) => void): void {
    this.onGameSelectCallback = callback;
  }

  /**
   * Render the landing page
   */
  render(): void {
    this.container.innerHTML = `
      <div class="landing-page">
        <header class="landing-header">
          <div class="container">
            <h1>DOOM Browser Player</h1>
            <p>Play DOOM in your browser with WebAssembly</p>
          </div>
        </header>

        <main class="landing-main">
          <div class="container">
            <h2>Select a Game</h2>
            <div class="game-grid" id="game-grid">
              ${this.renderGameCards()}
            </div>
          </div>
        </main>

        <footer class="landing-footer">
          <div class="container">
            <div class="footer-content">
              <div class="footer-links">
                <a href="https://github.com/GMH-Code/Dwasm" target="_blank" rel="noopener noreferrer">
                  View Source on GitHub
                </a>
                <a href="https://www.gnu.org/licenses/gpl-2.0.html" target="_blank" rel="noopener noreferrer">
                  License (GPL-2.0)
                </a>
                <a href="https://doomwiki.org/" target="_blank" rel="noopener noreferrer">
                  DOOM Wiki
                </a>
              </div>
              <div class="footer-credits">
                <p>
                  Based on <a href="https://github.com/GMH-Code/Dwasm" target="_blank">Dwasm</a>, 
                  <a href="https://github.com/coelckers/prboom-plus" target="_blank">PrBoom+</a>, 
                  and <a href="https://github.com/JadingTsunami/prboomX" target="_blank">PrBoomX</a>
                </p>
                <p>
                  Not affiliated with id Software, Bethesda Softworks, or ZeniMax Media. 
                  All trademarks and copyrights are the property of their respective owners.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;

    this.attachEventListeners();
  }

  /**
   * Render game cards
   */
  private renderGameCards(): string {
    return GAME_CATALOG.map(game => `
      <article class="game-card" data-game-id="${game.id}" role="button" tabindex="0" aria-label="Play ${game.title}">
        <div class="game-card-image" style="background-image: url('${game.coverArt}')">
          <span class="game-card-image-placeholder" aria-hidden="true">🎮</span>
        </div>
        <div class="game-card-content">
          <h3 class="game-card-title">${game.title}</h3>
          <p class="game-card-description">${game.description}</p>
          <div class="game-card-info">
            <span class="game-card-size">
              📦 ${this.formatBytes(game.size)}
            </span>
            <span class="game-card-legal">${this.getLegalBadge(game.legalInfo)}</span>
          </div>
        </div>
      </article>
    `).join('');
  }

  /**
   * Get legal badge text
   */
  private getLegalBadge(legalInfo: string): string {
    if (legalInfo.toLowerCase().includes('free')) {
      return 'FREE';
    } else if (legalInfo.toLowerCase().includes('shareware')) {
      return 'SHAREWARE';
    }
    return 'COMMERCIAL';
  }

  /**
   * Format bytes to human-readable string
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  }

  /**
   * Attach event listeners
   */
  private attachEventListeners(): void {
    const gameCards = this.container.querySelectorAll('.game-card');
    
    gameCards.forEach(card => {
      const gameId = card.getAttribute('data-game-id');
      if (!gameId) return;

      const game = GAME_CATALOG.find(g => g.id === gameId);
      if (!game) return;

      // Click handler
      card.addEventListener('click', () => {
        if (this.onGameSelectCallback) {
          this.onGameSelectCallback(game);
        }
      });

      // Keyboard handler
      card.addEventListener('keydown', (e: Event) => {
        const event = e as KeyboardEvent;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (this.onGameSelectCallback) {
            this.onGameSelectCallback(game);
          }
        }
      });
    });
  }

  /**
   * Show the landing page
   */
  show(): void {
    this.container.classList.remove('hidden');
  }

  /**
   * Hide the landing page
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
