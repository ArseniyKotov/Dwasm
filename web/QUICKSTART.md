# Dwasm Phase 2 - Quick Start Guide

## What is Phase 2?

Phase 2 implements the **Core Web Platform** - a complete React + TypeScript web application that provides a modern interface for:
- Uploading and managing WAD files
- Configuring and launching DOOM games
- Managing save files
- Playing DOOM in your browser via WebAssembly

## Prerequisites

- Node.js 18+ installed
- A modern web browser (Chrome, Firefox, Edge, Safari 15+)
- WAD files (IWAD and optionally PWADs)

## Installation

```bash
# Navigate to the web directory
cd /projects/sandbox/Dwasm/web

# Install dependencies
npm install
```

## Development

### Start Development Server

```bash
npm run dev
```

This will start the Vite development server at http://localhost:3000

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run type-check   # Run TypeScript type checking
npm run lint         # Run ESLint
```

## First-Time Usage

### Step 1: Upload WAD Files

1. Navigate to the "Upload WADs" tab
2. Drag and drop your WAD files or click to browse
3. Wait for validation and upload to complete
4. You'll see your files listed in the IWAD and PWAD sections

**Required**: At least one IWAD file (e.g., doom.wad, doom2.wad, freedoom1.wad)
**Optional**: PWAD files for mods and custom levels

### Step 2: Configure Game

1. Navigate to the "Configure" tab
2. Select an IWAD (required)
3. Optionally select PWADs
4. Choose your skill level (1-5)
5. Optionally configure:
   - Fast monsters
   - No monsters
   - Respawn monsters
   - Turbo speed
   - Warp to specific level
6. Click "Launch Game"

### Step 3: Play!

- The game will load in fullscreen canvas
- Use ESC to access the in-game menu
- Use F1 for help
- Click the fullscreen button to toggle fullscreen mode
- Click the exit button to return to configuration

### Step 4: Manage Saves

1. Navigate to the "Save Files" tab
2. View all 8 save slots for your current WAD combination
3. Actions available:
   - **Load**: Resume from a save point
   - **Export**: Download save as JSON backup
   - **Delete**: Remove save from storage
   - **Import**: Upload save from JSON backup

## Project Structure

```
web/
├── src/
│   ├── components/        # React UI components
│   ├── services/          # Business logic (database, engine)
│   ├── utils/             # Helper functions
│   ├── types/             # TypeScript type definitions
│   ├── styles/            # CSS stylesheets
│   ├── App.tsx            # Main application
│   └── main.tsx           # Entry point
├── index.html             # HTML template
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
└── vite.config.ts         # Vite config
```

## Key Features

### ✅ File Management
- Drag-and-drop upload
- WAD validation
- File size limits (100MB)
- IndexedDB storage

### ✅ Game Configuration
- 10+ preset game configurations
- Custom options
- Skill levels
- Game modifiers

### ✅ Engine Integration
- WebAssembly loading
- Error handling
- Timeout detection
- Console output

### ✅ Save System
- 8 slots per WAD combination
- Metadata tracking
- Import/export
- Automatic organization

### ✅ Browser Support
- Compatibility detection
- Feature warnings
- Fullscreen support
- Audio permissions

## Browser Requirements

### Required (Critical)
- ✅ WebAssembly
- ✅ IndexedDB

### Recommended
- ✅ WebGL (for hardware rendering)
- ✅ Web Audio API (for sound)
- ✅ Fullscreen API (for immersive mode)
- ✅ Pointer Lock API (for mouse control)
- ✅ Gamepad API (for controllers)

## Troubleshooting

### "Browser not supported"
- Update to the latest version of Chrome, Firefox, Edge, or Safari 15+

### "Failed to load WAD file"
- Check file is a valid WAD file
- Check file size is under 100MB
- Check file extension is .wad

### "Engine load timeout"
- Check network connection
- Check WebAssembly files are accessible
- Try refreshing the page

### Save files not appearing
- Ensure you've selected the same WAD combination
- Check browser storage hasn't been cleared
- Try the Export feature to backup saves

## Development Tips

### Hot Module Replacement
Vite supports HMR - your changes will appear instantly without page refresh.

### Type Checking
Run `npm run type-check` to verify TypeScript types before committing.

### Browser DevTools
Use browser DevTools to:
- Inspect IndexedDB (Application tab)
- Monitor network requests
- View console logs
- Debug issues

### Adding New Game Presets

Edit `src/utils/gameConfig.ts`:

```typescript
{
  id: 'my-game',
  name: 'My Game',
  description: 'Description here',
  iwadRequired: ['mygame.wad'],
  defaultArgs: [],
  skillLevels: SKILL_LEVELS,
}
```

## Production Build

```bash
# Build for production
npm run build

# Output will be in dist/ directory
# Deploy dist/ to any static hosting service
```

### Deployment Options

- Netlify: Connect your repository
- Vercel: Connect your repository
- AWS S3 + CloudFront: Upload dist/
- GitHub Pages: Push dist/ to gh-pages branch

## Integration with Phase 1

Phase 2 (this web platform) integrates with Phase 1 (build pipeline):

1. Phase 1 builds the Dwasm WASM engine
2. Phase 2 loads and runs the engine
3. Both can be deployed together or separately

**Expected file structure in production**:
```
/
├── index.html           # Phase 2 entry point
├── assets/              # Phase 2 bundled files
│   ├── index.js
│   └── index.css
└── dwasm/               # Phase 1 WASM build
    ├── index.wasm
    ├── index.js
    └── index.data
```

## Next Steps

- Upload your WAD files
- Try different game configurations
- Experiment with save file management
- Customize the UI in `src/styles/main.css`
- Add your own game presets

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify your browser meets requirements
3. Review the implementation documentation
4. Check GitHub issues

## License

This implementation follows the same license as the Dwasm project.

---

**Phase 2 Complete!** ✅

All features requested in the Phase 2 specification have been implemented and are ready to use.
