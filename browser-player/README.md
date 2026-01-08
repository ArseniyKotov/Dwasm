# DOOM Browser Player

A modern web application for playing DOOM in the browser using WebAssembly (Dwasm).

## Features

### Core Functionality
- 🎮 **Game Selection Interface** - Browse and select from available DOOM games
- 💾 **Asset Management** - Automatic downloading and caching of IWAD files using IndexedDB
- ✓ **Integrity Verification** - SHA-256 checksum validation for downloaded files
- 🔄 **Smart Retry Logic** - Exponential backoff retry mechanism for failed downloads
- 🎯 **State Management** - Robust state machine for game lifecycle management
- 🎨 **Modern UI** - Clean, responsive interface with dark DOOM aesthetic

### User Experience
- 📊 **Loading Progress** - Real-time progress tracking with phase indicators
- ⚠️ **Error Handling** - User-friendly error messages with recovery options
- ⏸️ **Pause Menu** - Full-featured pause menu with settings access
- ⚙️ **Settings Panel** - Volume controls, resolution selection, and debug options
- 📈 **Performance Monitor** - FPS counter and performance metrics (optional)
- ♿ **Accessibility** - Keyboard navigation, ARIA labels, and screen reader support

### Technical Features
- 🚀 **WebAssembly Engine** - Powered by Dwasm (PrBoom+ for the web)
- 🗄️ **IndexedDB Caching** - Persistent storage for game files
- 🔒 **Pointer Lock Integration** - Seamless mouse control with auto-pause
- 🔇 **Tab Visibility Handling** - Automatic audio muting when tab is hidden
- 💿 **Virtual Filesystem** - Emscripten FS integration for IWAD mounting
- 🎵 **Audio System** - Volume control integration with Dwasm

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Modern web browser with WebAssembly support (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

### Installation

```bash
# Navigate to the browser player directory
cd browser-player

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will open automatically at `http://localhost:3000`

### Building for Production

```bash
# Build the application
npm run build

# Preview production build
npm run preview
```

The built files will be in the `dist/` directory.

## Project Structure

```
browser-player/
├── src/
│   ├── components/         # UI components
│   │   ├── LandingPage.ts
│   │   ├── LoadingScreen.ts
│   │   ├── ErrorDialog.ts
│   │   ├── PauseMenu.ts
│   │   ├── SettingsPanel.ts
│   │   └── FPSCounter.ts
│   ├── services/          # Core services
│   │   ├── AssetManager.ts
│   │   ├── ErrorManager.ts
│   │   ├── PerformanceMonitor.ts
│   │   └── StateCoordinator.ts
│   ├── config/            # Configuration
│   │   └── gameCatalog.ts
│   ├── types/             # TypeScript types
│   │   └── index.ts
│   ├── styles/            # CSS styles
│   │   ├── main.css
│   │   ├── landing.css
│   │   └── overlays.css
│   └── main.ts            # Application entry point
├── public/                # Static assets
│   └── assets/
│       ├── covers/        # Game cover art
│       └── icons/         # Favicons and icons
├── index.html             # HTML entry point
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite build configuration
```

## Configuration

### Game Catalog

Edit `src/config/gameCatalog.ts` to add or modify available games:

```typescript
{
  id: 'game-id',
  title: 'Game Title',
  iwadUrl: 'https://example.com/game.wad',
  iwadFilename: 'game.wad',
  checksum: 'sha256-hash',
  size: 1234567,
  coverArt: '/assets/covers/game.jpg',
  description: 'Game description',
  legalInfo: 'Legal information',
  purchaseUrl: 'https://store.example.com'
}
```

### Settings

Default settings are stored in `src/main.ts` and can be customized:

```typescript
{
  volume: {
    sfx: 70,    // Sound effects volume (0-100)
    music: 50   // Music volume (0-100)
  },
  resolution: '1280x720',  // Screen resolution
  debug: false             // Show FPS counter
}
```

## Integration with Dwasm

To integrate the pre-built Dwasm engine:

1. Build Dwasm following the [main README instructions](../README.md)
2. Copy the Dwasm build artifacts to `public/dwasm/`:
   - `index.js`
   - `index.wasm`
   - `index.data`
   - `prboomx.wad`

3. The application will automatically load these files when starting a game.

## Browser Compatibility

| Browser | Minimum Version | Notes |
|---------|----------------|-------|
| Chrome  | 90+            | Full support |
| Firefox | 88+            | Full support |
| Safari  | 14+            | Full support |
| Edge    | 90+            | Full support |

**Required Features:**
- WebAssembly support
- IndexedDB
- Web Crypto API (for SHA-256)
- Pointer Lock API (for mouse control)
- Canvas API

## Keyboard Shortcuts

- **ESC** - Pause/Resume game
- **F** - Toggle FPS counter (during gameplay)

## Development

### Type Checking

```bash
npm run type-check
```

### Code Style

The project uses TypeScript strict mode and follows modern ES6+ conventions.

### Adding New Features

1. Create new components in `src/components/`
2. Create new services in `src/services/`
3. Update types in `src/types/index.ts`
4. Add styles in `src/styles/`
5. Wire up in `src/main.ts`

## Performance

### Optimization Tips

- Game files are cached in IndexedDB after first download
- Minification and compression applied in production builds
- Lazy loading of Dwasm engine (loaded only when starting a game)
- Efficient state management to minimize re-renders

### Storage Usage

- Each IWAD file: ~4-15 MB (cached in IndexedDB)
- Application bundle: ~50-100 KB (gzipped)
- Total storage depends on number of games downloaded

## Legal & Licensing

### This Application
- License: GPL-2.0 (same as Dwasm/PrBoom+)
- Source: https://github.com/GMH-Code/Dwasm

### DOOM Games
- **Shareware versions**: Freely distributable
- **Freedoom**: Free software, BSD license
- **Commercial versions**: Must be legally purchased

**Important:** Only use game files you have legal rights to use. This application does not include any DOOM game files.

## Troubleshooting

### Game won't load
- Check browser console for errors
- Verify internet connection (for first-time downloads)
- Clear browser cache and IndexedDB
- Try a different browser

### Performance issues
- Enable hardware acceleration in browser settings
- Close other tabs/applications
- Lower resolution in settings
- Disable FPS counter if enabled

### Audio not working
- Check browser audio permissions
- Increase volume in settings
- Ensure browser tab is not muted
- Try clicking on the page to enable audio context

### Storage errors
- Check available disk space
- Enable cookies and site data in browser settings
- Clear IndexedDB storage if full

## Credits

- **Dwasm**: WebAssembly port by [GMH-Code](https://github.com/GMH-Code/Dwasm)
- **PrBoom+**: Enhanced DOOM engine
- **PrBoomX**: Extended PrBoom features
- **Original DOOM**: id Software

## Contributing

This is part of the Dwasm project. For contributions, please refer to the main repository.

## Support

For issues and questions:
- GitHub Issues: https://github.com/GMH-Code/Dwasm/issues
- DOOM Wiki: https://doomwiki.org/

---

**Disclaimer:** This project is not affiliated with, endorsed by, or in any way connected to id Software, Bethesda Softworks, or ZeniMax Media. All trademarks and copyrights are the property of their respective owners.
