# DOOM Browser Player - Design Document

## 1. Architecture Overview

### 1.1 System Architecture

The application follows a service-oriented architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                        User Interface                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Landing  │ │ Loading  │ │  Error   │ │  Pause   │       │
│  │   Page   │ │  Screen  │ │  Dialog  │ │   Menu   │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│  ┌──────────┐ ┌──────────┐                                  │
│  │ Settings │ │   FPS    │                                  │
│  │  Panel   │ │ Counter  │                                  │
│  └──────────┘ └──────────┘                                  │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                  State Coordinator                           │
│         (Application State Machine & Lifecycle)              │
└──────┬────────────┬────────────┬────────────┬───────────────┘
       │            │            │            │
┌──────┴──────┐ ┌──┴─────┐ ┌───┴────────┐ ┌─┴──────────────┐
│   Asset     │ │ Error  │ │Performance │ │  Audio System  │
│   Manager   │ │Manager │ │  Monitor   │ │  (Dwasm)       │
└─────────────┘ └────────┘ └────────────┘ └────────────────┘
       │
┌──────┴──────────────────────────────────────────────────────┐
│              Storage Layer (IndexedDB)                       │
└──────────────────────────────────────────────────────────────┘
       │
┌──────┴──────────────────────────────────────────────────────┐
│          Dwasm Engine (WebAssembly)                          │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐              │
│  │  Virtual   │ │   Game     │ │  Rendering │              │
│  │ Filesystem │ │   Logic    │ │   Engine   │              │
│  └────────────┘ └────────────┘ └────────────┘              │
└──────────────────────────────────────────────────────────────┘
```

### 1.2 Component Hierarchy

```
DoomBrowserPlayer (Main Application)
├── StateCoordinator (Service)
│   ├── AssetManager (Service)
│   ├── ErrorManager (Service)
│   └── PerformanceMonitor (Service)
├── LandingPage (Component)
├── LoadingScreen (Component)
├── ErrorDialog (Component)
├── PauseMenu (Component)
├── SettingsPanel (Component)
└── FPSCounter (Component)
```

## 2. State Machine Design

### 2.1 Application States

```
┌─────────┐
│ LANDING │ ◄──────────────┐
└────┬────┘                │
     │ startGame()         │
     ▼                     │ stopGame()
┌─────────┐                │
│ LOADING │                │
└────┬────┘                │
     │ success             │
     ▼                     │
┌─────────┐                │
│ PLAYING │ ───────────────┘
└────┬────┘                ▲
     │ pauseGame()         │
     ▼                     │ resumeGame()
┌─────────┐                │
│ PAUSED  │ ───────────────┘
└────┬────┘
     │ error
     ▼
┌─────────┐
│  ERROR  │ ───────────────┐
└─────────┘                │
     ▲                     │ retry/restart
     └─────────────────────┘
```

### 2.2 State Transitions

| From State | Event | To State | Actions |
|-----------|-------|----------|---------|
| LANDING | Game selected | LOADING | Show loading screen, start asset download |
| LOADING | Assets loaded & engine ready | PLAYING | Show canvas, start performance monitoring |
| LOADING | Error occurred | ERROR | Show error dialog, log error |
| PLAYING | ESC pressed | PAUSED | Show pause menu, stop performance monitoring |
| PLAYING | Pointer lock lost | PAUSED | Auto-pause, show pause menu |
| PLAYING | Tab hidden | PAUSED | Auto-pause, mute audio |
| PLAYING | Error occurred | ERROR | Show error dialog, cleanup |
| PAUSED | Resume selected | PLAYING | Hide pause menu, resume monitoring |
| PAUSED | Exit selected | LANDING | Cleanup, show landing page |
| ERROR | Retry | LOADING | Clear cache, retry download |
| ERROR | Restart | LOADING | Reload game from start |
| ERROR | Back to menu | LANDING | Cleanup, show landing page |

## 3. Data Flow

### 3.1 Game Loading Flow

```
User Selects Game
       ↓
Check Cache (IndexedDB)
       ↓
   ┌───┴───┐
   │ Found?│
   └───┬───┘
    No │ Yes
       ↓  ↓
  Download Cache
  from URL  Hit
       ↓    ↓
   Calculate ←┘
   Checksum
       ↓
  ┌────┴────┐
  │ Valid?  │
  └────┬────┘
   Yes │ No → Error
       ↓
  Store in
  IndexedDB
       ↓
Initialize
  Engine
       ↓
Mount IWAD
to Virtual FS
       ↓
Start Game
```

### 3.2 Error Handling Flow

```
Error Occurs
     ↓
Classify Error Type
     ↓
Log to Console
     ↓
Determine Recovery Strategy
     ↓
Show Error Dialog
     ↓
User Selects Action
     ↓
┌────┴────┬─────┬──────┐
│         │     │      │
Retry  Restart Menu  None
│         │     │      │
└─────────┴─────┴──────┘
```

## 4. Component Design

### 4.1 LandingPage Component

**Purpose**: Display game selection interface

**State**:
- `onGameSelectCallback`: Callback for game selection

**Methods**:
- `render()`: Render landing page HTML
- `onGameSelect(callback)`: Set game selection callback
- `show()`: Display landing page
- `hide()`: Hide landing page

**UI Elements**:
- Header with title and description
- Grid of game cards
- Footer with links and credits

### 4.2 LoadingScreen Component

**Purpose**: Display loading progress

**State**:
- `progressBar`: Progress bar element reference
- `messageElement`: Status message element reference
- `phaseElements`: Map of phase indicator elements

**Methods**:
- `render(gameName)`: Render loading screen
- `updateProgress(progress)`: Update progress display
- `updatePhaseIndicators(phase, percent)`: Update phase visuals
- `show()`: Display loading screen
- `hide()`: Hide loading screen

**Progress Phases**:
1. Download: Fetching IWAD file
2. Verify: Checking SHA-256 checksum
3. Mount: Writing to virtual filesystem
4. Initialize: Starting Dwasm engine

### 4.3 ErrorDialog Component

**Purpose**: Display error messages with recovery options

**State**:
- `onRetryCallback`: Retry action callback
- `onRestartCallback`: Restart action callback
- `onMenuCallback`: Return to menu callback

**Methods**:
- `show(error, recoveryMessage)`: Display error dialog
- `hide()`: Hide error dialog
- `onRetry(callback)`: Set retry callback
- `onRestart(callback)`: Set restart callback
- `onMenu(callback)`: Set menu callback

**Error Display**:
- Error icon (visual indicator)
- Error type and message
- Technical details (expandable)
- Recovery suggestion
- Action buttons

### 4.4 PauseMenu Component

**Purpose**: Display pause menu overlay

**State**:
- `onResumeCallback`: Resume game callback
- `onSettingsCallback`: Open settings callback
- `onExitCallback`: Exit to menu callback

**Methods**:
- `render()`: Render pause menu
- `show()`: Display pause menu
- `hide()`: Hide pause menu
- `onResume(callback)`: Set resume callback
- `onSettings(callback)`: Set settings callback
- `onExit(callback)`: Set exit callback

**Menu Options**:
- Resume Game
- Settings
- Exit to Menu

### 4.5 SettingsPanel Component

**Purpose**: Manage game settings

**State**:
- `settings`: Current settings object
- `onCloseCallback`: Close panel callback
- `onSettingsChangeCallback`: Settings change callback

**Methods**:
- `render()`: Render settings panel
- `getSettings()`: Get current settings
- `updateSettings(settings)`: Update settings
- `show()`: Display settings panel
- `hide()`: Hide settings panel

**Settings**:
- SFX Volume: 0-100% slider
- Music Volume: 0-100% slider
- Resolution: Dropdown selector
- Debug Mode: Checkbox toggle

### 4.6 FPSCounter Component

**Purpose**: Display performance metrics

**State**:
- `visible`: Visibility state

**Methods**:
- `render()`: Render FPS counter
- `update(metrics)`: Update display with new metrics
- `show()`: Display FPS counter
- `hide()`: Hide FPS counter
- `isVisible()`: Check visibility state

**Display**:
- FPS value
- Memory usage (if available)

## 5. Service Design

### 5.1 AssetManager Service

**Purpose**: Handle asset downloading, caching, and verification

**Key Features**:
- IndexedDB integration for persistent caching
- SHA-256 checksum verification using Web Crypto API
- Exponential backoff retry mechanism
- Real-time progress tracking with ReadableStream
- Automatic cache management

**Methods**:
```typescript
initialize(): Promise<void>
loadIWAD(url, filename, checksum, size): Promise<ArrayBuffer>
onProgress(callback): void
clearCache(): Promise<void>
getCacheStats(): Promise<{count, totalSize}>
```

**Cache Schema**:
```typescript
{
  filename: string,
  data: ArrayBuffer,
  checksum: string,
  timestamp: number,
  size: number
}
```

### 5.2 ErrorManager Service

**Purpose**: Handle error classification, logging, and recovery

**Error Types**:
- NETWORK: Connection failures
- INTEGRITY: Checksum mismatches
- ENGINE_CRASH: WebAssembly errors
- STORAGE: IndexedDB issues
- BROWSER_COMPATIBILITY: Missing features
- UNKNOWN: Unclassified errors

**Methods**:
```typescript
handleError(error, context): AppError
onError(callback): void
getRecoveryStrategy(errorType): {action, message}
checkBrowserCompatibility(): AppError | null
getErrorLog(): AppError[]
```

**Recovery Strategies**:
- RETRY: Clear cache and download again
- RESTART: Reinitialize game
- MENU: Return to landing page
- NONE: No recovery available

### 5.3 PerformanceMonitor Service

**Purpose**: Track and report performance metrics

**Metrics Tracked**:
- FPS: Frames per second
- Memory: Heap usage (Chrome only)
- Load Times: Download, verification, initialization

**Methods**:
```typescript
start(): void
stop(): void
onMetricsUpdate(callback): void
startPhase(phase): void
endPhase(phase): void
getMetrics(): PerformanceMetrics
getReport(): string
```

**Implementation**:
- Uses `requestAnimationFrame` for FPS calculation
- Updates metrics every 1 second
- Tracks load time for each phase

### 5.4 StateCoordinator Service

**Purpose**: Manage application state and lifecycle

**Responsibilities**:
- State machine implementation
- Game lifecycle management (start, pause, resume, stop)
- Dwasm engine integration
- Pointer lock management
- Service orchestration

**Methods**:
```typescript
initialize(): Promise<void>
startGame(game, canvas): Promise<void>
pauseGame(): void
resumeGame(): void
stopGame(): void
onStateChange(callback): void
getState(): GameState
```

**Integration Points**:
- AssetManager: Asset loading
- ErrorManager: Error handling
- PerformanceMonitor: Performance tracking
- Emscripten Module: Engine interface

## 6. Dwasm Integration

### 6.1 Module Configuration

```typescript
Module = {
  canvas: HTMLCanvasElement,
  print: (text) => void,        // Console output
  printErr: (text) => void,     // Error output
  setStatus: (text) => void,    // Status updates
  hideConsole: () => void,      // Hide text console
  showConsole: () => void,      // Show text console
  captureMouse: () => void,     // Request pointer lock
  onRuntimeInitialized: () => void,  // Ready callback
  arguments: string[],          // Command-line args
  FS: {
    writeFile: (path, data) => void,
    readFile: (path) => Uint8Array,
    unlink: (path) => void
  }
}
```

### 6.2 Filesystem Integration

IWAD files are mounted to the virtual filesystem:

```typescript
// Write IWAD to virtual filesystem
Module.FS.writeFile('/doom1.wad', uint8ArrayData);

// Pass IWAD to engine via command-line args
Module.arguments = ['-iwad', 'doom1.wad'];
```

### 6.3 Pointer Lock Management

```javascript
// Request pointer lock
canvas.requestPointerLock();

// Monitor pointer lock state
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement) {
    // Auto-pause when pointer lock lost
    coordinator.pauseGame();
  }
});
```

## 7. Storage Design

### 7.1 IndexedDB Schema

**Database**: `DoomBrowserPlayer`
**Version**: 1

**Object Store**: `wadFiles`
- **Key Path**: `filename`
- **Indexes**:
  - `timestamp` (non-unique)
  - `checksum` (non-unique)

**Operations**:
- Get: Retrieve cached WAD by filename
- Put: Store/update WAD with metadata
- Delete: Remove specific WAD
- Clear: Remove all cached WADs
- GetAll: List all cached WADs

### 7.2 LocalStorage Schema

**Key**: `doomBrowserPlayerSettings`

**Value** (JSON):
```json
{
  "volume": {
    "sfx": 70,
    "music": 50
  },
  "resolution": "1280x720",
  "debug": false
}
```

## 8. UI/UX Design

### 8.1 Color Palette

```css
--bg-primary: #0a0a0a;      /* Pure black background */
--bg-secondary: #1a1a1a;    /* Dark gray panels */
--bg-tertiary: #2a2a2a;     /* Lighter gray elements */
--text-primary: #e0e0e0;    /* Light gray text */
--text-secondary: #a0a0a0;  /* Muted gray text */
--accent-red: #ff3030;      /* DOOM red */
--accent-yellow: #ffff80;   /* Warning/highlight */
--accent-green: #30ff30;    /* Success/active */
--border-color: #404040;    /* Border color */
```

### 8.2 Typography

- **Font Family**: Arial, Helvetica, sans-serif
- **Base Size**: 16px (1rem)
- **Headings**: Bold, uppercase, letter-spacing
- **H1**: 2rem, red color, text shadow
- **H2**: 1.5rem, yellow color
- **Body**: 1rem, light gray

### 8.3 Button States

- **Default**: Dark background, light border
- **Hover**: Lighter background, accent border, lifted shadow
- **Active**: No lift, pressed appearance
- **Disabled**: 50% opacity, no pointer events
- **Primary**: Red background, bold
- **Secondary**: Transparent background, yellow border

### 8.4 Animations

- **Fade In**: 250ms ease-in-out (overlays)
- **Slide Up**: 250ms ease-in-out (modals)
- **Spinner**: 800ms linear infinite rotation
- **Pulse**: 1s ease-in-out infinite (active phases)
- **Hover**: 150ms ease-in-out (buttons)

### 8.5 Responsive Breakpoints

- **Desktop**: > 768px
- **Tablet**: 768px - 481px
- **Mobile**: ≤ 480px

**Adjustments**:
- Mobile: Single column layout, full-width buttons
- Tablet: 2-column game grid
- Desktop: 3+ column game grid

## 9. Performance Optimization

### 9.1 Bundle Size

**Strategies**:
- Tree-shaking unused code
- Minification (Terser)
- Compression (Gzip/Brotli)
- Code splitting (lazy loading)
- Remove console logs in production

**Target**: < 200KB gzipped

### 9.2 Runtime Performance

**Strategies**:
- Use `requestAnimationFrame` for smooth animations
- Debounce/throttle frequent updates
- Cache DOM queries
- Minimize reflows and repaints
- Efficient event listeners

**Target**: 60 FPS during gameplay

### 9.3 Loading Performance

**Strategies**:
- Preconnect to external domains
- Lazy load Dwasm engine (only when starting game)
- Cache assets in IndexedDB
- Show progress feedback
- Non-blocking operations

**Target**: < 3s initial load

## 10. Accessibility

### 10.1 Keyboard Navigation

- **Tab**: Navigate through interactive elements
- **Enter/Space**: Activate buttons
- **ESC**: Pause/resume, close dialogs
- **F**: Toggle FPS counter
- All interactive elements focusable

### 10.2 Screen Readers

- ARIA labels on all controls
- Alt text on images
- Live regions for dynamic content
- Semantic HTML structure
- Clear heading hierarchy

### 10.3 Visual Accessibility

- High contrast colors (WCAG AA)
- Clear focus indicators (2px outline)
- Large click targets (44x44px minimum)
- Readable font sizes (16px minimum)
- No information conveyed by color alone

## 11. Security Considerations

### 11.1 Content Security

- HTTPS for all external resources
- No inline scripts (CSP compatible)
- Checksum verification for downloads
- No eval() or dynamic code execution

### 11.2 Data Privacy

- No tracking or analytics
- No personal data collection
- No server communication (except asset downloads)
- LocalStorage for preferences only
- Clear privacy policy in footer

## 12. Testing Strategy

### 12.1 Browser Testing

**Browsers to Test**:
- Chrome 90+ (Windows, macOS, Linux)
- Firefox 88+ (Windows, macOS, Linux)
- Safari 14+ (macOS, iOS)
- Edge 90+ (Windows)

**Test Scenarios**:
- Game loading and playback
- Asset caching and retrieval
- Error handling and recovery
- Settings persistence
- Pointer lock behavior
- Audio playback

### 12.2 Error Scenarios

- Network failures (offline, timeout)
- Corrupted downloads (checksum fail)
- Storage quota exceeded
- Missing browser features
- Memory pressure
- Engine crashes

### 12.3 Performance Testing

- Large IWAD downloads (15MB+)
- Multiple cached games
- Extended gameplay sessions
- Low-memory devices
- Slow network connections

## 13. Deployment

### 13.1 Build Process

```bash
# Development
npm run dev          # Start dev server with HMR

# Production
npm run build        # Build optimized bundle
npm run preview      # Preview production build
```

### 13.2 File Structure (Production)

```
dist/
├── index.html           # Entry point
├── assets/
│   ├── main.[hash].js   # Application bundle
│   ├── main.[hash].css  # Styles
│   └── covers/          # Game cover art
├── dwasm/               # Dwasm engine (copied manually)
│   ├── index.js
│   ├── index.wasm
│   ├── index.data
│   └── prboomx.wad
└── favicon.ico
```

### 13.3 Server Requirements

- Static file server (Nginx, Apache, CDN)
- HTTPS support (required for WebAssembly)
- Gzip/Brotli compression enabled
- CORS headers (if serving Dwasm from different domain)
- Cache headers for static assets

### 13.4 CDN Configuration

```
# Cache durations
*.html    : no-cache (validate each time)
*.js, *.css : 1 year (versioned with hash)
*.wasm, *.data : 1 year (versioned)
*.wad     : 1 year (immutable)
images/   : 1 month
```

## 14. Monitoring and Logging

### 14.1 Console Logging

**Log Levels**:
- `console.log()`: General information
- `console.info()`: State changes, important events
- `console.warn()`: Warnings, non-critical issues
- `console.error()`: Errors, failures
- `console.group()`: Error details

**Production**: Remove `console.log()` calls

### 14.2 Error Tracking

All errors logged with:
- Timestamp
- Error type
- Message
- Stack trace
- Context (where error occurred)
- Browser info

### 14.3 Performance Tracking

Logged metrics:
- Load times for each phase
- FPS during gameplay
- Memory usage (if available)
- Cache hit/miss ratio

## 15. Future Enhancements

### Phase 2 (v2.0)
- Save game management UI
- PWAD upload and management
- Advanced settings (graphics options)
- Touch controls for mobile

### Phase 3 (v3.0)
- WebSockets multiplayer
- Demo recording and playback
- Cloud save sync
- Social features

### Phase 4 (v4.0)
- Mod browser and installer
- Level editor integration
- Community features
- Advanced customization
