# Dwasm Web Platform - Phase 2: Core Web Platform

This is the Phase 2 implementation of the Dwasm web hosting platform, providing a complete web interface for uploading, managing, and playing DOOM via WebAssembly.

## Features Implemented

### ✅ React + TypeScript Setup
- Vite-based development environment
- TypeScript for type safety
- Modern React with hooks
- Component-based architecture

### ✅ Responsive Layout
- Mobile-friendly responsive design
- Dark theme optimized for gaming
- Tabbed navigation interface
- Fullscreen game canvas

### ✅ Browser Compatibility Detection
- Automatic detection of required features:
  - WebAssembly support
  - IndexedDB support
  - WebGL support
  - Web Audio API
  - Fullscreen API
  - Pointer Lock API
  - Gamepad API
- User-friendly warnings for unsupported features
- Browser name and version detection

### ✅ File Upload Interface
- Drag-and-drop support for WAD files
- Click to browse file selection
- Multiple file upload support
- Visual feedback during upload
- Progress indication

### ✅ WAD Validation Engine
- Complete WAD file format parser
- Header validation (IWAD/PWAD detection)
- Lump directory parsing and validation
- Size limit enforcement (100MB max)
- Format checking and error reporting
- Detection of required lumps for IWADs
- Suspicious pattern detection
- Detailed validation errors and warnings

### ✅ IndexedDB Storage
- Complete database schema with three object stores:
  - `wads`: WAD file storage with indexes
  - `saves`: Save file storage with indexes
  - `config`: Configuration storage
- Full CRUD operations for all entities
- Efficient querying with indexes
- Database statistics and management

### ✅ Game Configuration Interface
- IWAD selection (required)
- PWAD selection (optional, multiple)
- Preset configurations for common DOOM variants:
  - DOOM (Shareware)
  - The Ultimate DOOM
  - DOOM II: Hell on Earth
  - Final DOOM: TNT Evilution
  - Final DOOM: The Plutonia Experiment
  - Freedoom: Phase 1 & 2
  - Heretic
  - Hexen
  - Chex Quest
- Custom configuration options:
  - Skill level selection (1-5)
  - Fast monsters
  - No monsters
  - Respawn monsters
  - Turbo speed (50-200%)
  - Warp to specific level/map
- Command-line argument building

### ✅ Dwasm Engine Integration
- WebAssembly module loading
- Engine initialization with custom arguments
- WAD file loading into Emscripten filesystem
- Error handling and timeout detection
- Status monitoring and callbacks
- Console output capture

### ✅ Fullscreen and Audio Permissions
- Browser-specific fullscreen API support
- Fullscreen toggle controls
- Fullscreen state listeners
- Pointer lock support
- Web Audio API context initialization
- Automatic handling of autoplay restrictions
- Permission request UI

### ✅ Save File Storage
- Save file organization by WAD combination
- 8 save slots per WAD combination
- Save file metadata:
  - Map name and number
  - Skill level
  - Play time
  - Kill/Item/Secret percentages
  - Screenshot support (optional)
- Automatic save slot detection

### ✅ Save File Management Interface
- Visual save slot display
- Save file loading
- Save file deletion
- Import/Export functionality:
  - Export saves as JSON
  - Import saves from JSON
- Save file metadata display
- Empty slot indication
- Multiple slot management

## Project Structure

```
web/
├── src/
│   ├── components/         # React components
│   │   ├── BrowserWarning.tsx
│   │   ├── FileUpload.tsx
│   │   ├── GameCanvas.tsx
│   │   ├── GameConfig.tsx
│   │   ├── SaveManager.tsx
│   │   └── WADList.tsx
│   ├── services/          # Business logic services
│   │   ├── database.ts    # IndexedDB operations
│   │   ├── engineLoader.ts # Dwasm engine integration
│   │   └── saveFileManager.ts # Save file management
│   ├── utils/             # Utility functions
│   │   ├── browserDetection.ts
│   │   ├── gameConfig.ts
│   │   ├── helpers.ts
│   │   ├── permissions.ts
│   │   └── wadValidator.ts
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   ├── styles/            # CSS styles
│   │   └── main.css
│   ├── App.tsx            # Main application component
│   └── main.tsx           # Entry point
├── index.html             # HTML template
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript configuration
├── tsconfig.node.json     # TypeScript config for Vite
└── vite.config.ts         # Vite configuration
```

## Installation

```bash
cd web
npm install
```

## Development

```bash
npm run dev
```

This starts the development server at http://localhost:3000

## Build

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

## Type Checking

```bash
npm run type-check
```

## Technology Stack

- **React 18**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **IndexedDB (via idb)**: Client-side storage
- **CSS3**: Styling with custom properties

## Browser Requirements

### Required Features
- WebAssembly support
- IndexedDB support

### Recommended Features
- WebGL (for hardware rendering)
- Web Audio API (for sound)
- Fullscreen API (for immersive experience)
- Pointer Lock API (for mouse control)
- Gamepad API (for controller support)
- Local Storage (for settings persistence)

## Usage

1. **Upload WAD Files**: Drag and drop or click to upload IWAD and PWAD files
2. **Configure Game**: Select your IWAD, optional PWADs, and game settings
3. **Launch**: Click "Launch Game" to start playing
4. **Manage Saves**: Use the Save Files tab to manage your game saves

## File Size Limits

- Maximum WAD file size: 100MB
- Save files: Limited by browser IndexedDB quota (typically 50MB+)

## Features Not Yet Implemented

Phase 2 focuses on the core web platform. Future phases may include:
- Multiplayer support (Phase 3)
- Cloud save synchronization (Phase 3)
- Mod repository integration (Phase 4)
- Social features and leaderboards (Phase 5)
- Progressive Web App features (Phase 6)

## License

This implementation follows the same license as the Dwasm project.
