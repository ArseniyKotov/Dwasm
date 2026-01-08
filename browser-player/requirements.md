# DOOM Browser Player - Requirements Document

## 1. Overview

The DOOM Browser Player is a modern web application that enables users to play DOOM games directly in their web browser using WebAssembly technology. The application provides a complete gaming experience with asset management, state coordination, error handling, and performance monitoring.

## 2. Functional Requirements

### 2.1 Game Selection and Loading

#### 2.1.1 Landing Page
- **REQ-001**: The system SHALL display a landing page with a grid of available DOOM games
- **REQ-002**: Each game card SHALL display:
  - Game title
  - Cover art image
  - Description
  - File size
  - Legal status (FREE/SHAREWARE/COMMERCIAL)
- **REQ-003**: Users SHALL be able to select a game by clicking or keyboard navigation
- **REQ-004**: The system SHALL provide links to purchase commercial versions
- **REQ-005**: The landing page SHALL display credits and licensing information

#### 2.1.2 Asset Management
- **REQ-006**: The system SHALL download IWAD files from specified URLs
- **REQ-007**: The system SHALL display real-time download progress with:
  - Percentage completion
  - Bytes downloaded / total size
  - Current phase (download, verify, mount, initialize)
- **REQ-008**: The system SHALL cache downloaded files in IndexedDB for offline access
- **REQ-009**: The system SHALL verify file integrity using SHA-256 checksums
- **REQ-010**: The system SHALL implement exponential backoff retry logic (3 attempts) for failed downloads
- **REQ-011**: The system SHALL check cache before downloading files
- **REQ-012**: The system SHALL store metadata with cached files (checksum, timestamp, size)

### 2.2 Game Execution

#### 2.2.1 Engine Integration
- **REQ-013**: The system SHALL integrate the Dwasm WebAssembly engine
- **REQ-014**: The system SHALL mount IWAD files to the Emscripten virtual filesystem
- **REQ-015**: The system SHALL pass command-line arguments to the engine
- **REQ-016**: The system SHALL configure the canvas element for game rendering
- **REQ-017**: The system SHALL handle engine lifecycle events (initialization, runtime ready)

#### 2.2.2 Input Management
- **REQ-018**: The system SHALL support keyboard input for game controls
- **REQ-019**: The system SHALL support mouse input with pointer lock
- **REQ-020**: The system SHALL automatically pause game when pointer lock is lost
- **REQ-021**: The system SHALL support gamepad/joystick input (if available)
- **REQ-022**: The system SHALL provide keyboard shortcuts:
  - ESC: Pause/Resume
  - F: Toggle FPS counter

#### 2.2.3 Audio System
- **REQ-023**: The system SHALL initialize audio context on first user interaction
- **REQ-024**: The system SHALL support volume controls for:
  - Sound effects (0-100%)
  - Music (0-100%)
- **REQ-025**: The system SHALL mute audio when browser tab is hidden
- **REQ-026**: The system SHALL resume audio when tab becomes visible again
- **REQ-027**: The system SHALL persist volume settings in localStorage

### 2.3 User Interface

#### 2.3.1 Loading Screen
- **REQ-028**: The system SHALL display a loading screen during game initialization
- **REQ-029**: The loading screen SHALL show:
  - Game title being loaded
  - Animated spinner
  - Progress bar with percentage
  - Current status message
  - Phase indicators (download, verify, mount, initialize)
- **REQ-030**: Phase indicators SHALL change visual state (inactive, active, complete)

#### 2.3.2 Pause Menu
- **REQ-031**: The system SHALL display a pause menu when game is paused
- **REQ-032**: The pause menu SHALL provide options:
  - Resume Game
  - Settings
  - Exit to Menu
- **REQ-033**: The pause menu SHALL be accessible via ESC key
- **REQ-034**: The pause menu SHALL display keyboard hints

#### 2.3.3 Settings Panel
- **REQ-035**: The system SHALL provide a settings panel accessible from pause menu
- **REQ-036**: The settings panel SHALL include:
  - SFX volume slider (0-100%)
  - Music volume slider (0-100%)
  - Resolution selector (640x400, 800x600, 1024x768, 1280x720, 1920x1080)
  - Debug mode toggle (FPS counter)
- **REQ-037**: Settings changes SHALL take effect immediately
- **REQ-038**: Settings SHALL persist between sessions (localStorage)
- **REQ-039**: The settings panel SHALL be closeable via button or ESC key

#### 2.3.4 Error Dialog
- **REQ-040**: The system SHALL display error dialogs for all error conditions
- **REQ-041**: Error dialogs SHALL show:
  - Error type icon
  - Error message
  - Technical details (expandable)
  - Recovery suggestion
  - Action buttons (Retry, Restart, Back to Menu)
- **REQ-042**: Error dialogs SHALL be modal and block other interactions
- **REQ-043**: Error dialogs SHALL support keyboard navigation

#### 2.3.5 FPS Counter
- **REQ-044**: The system SHALL provide an optional FPS counter overlay
- **REQ-045**: The FPS counter SHALL display:
  - Current frames per second
  - Memory usage (if available)
- **REQ-046**: The FPS counter SHALL update every second
- **REQ-047**: The FPS counter SHALL be toggleable via settings or F key

### 2.4 State Management

#### 2.4.1 Application States
- **REQ-048**: The system SHALL implement a state machine with states:
  - LANDING: Main menu with game selection
  - LOADING: Downloading and initializing game
  - PLAYING: Active gameplay
  - PAUSED: Game paused by user
  - ERROR: Error condition
- **REQ-049**: State transitions SHALL be logged to console
- **REQ-050**: State changes SHALL trigger appropriate UI updates

#### 2.4.2 Game Lifecycle
- **REQ-051**: The system SHALL provide methods to:
  - Start game (load assets, initialize engine, begin gameplay)
  - Pause game (suspend gameplay, show pause menu)
  - Resume game (continue gameplay, request pointer lock)
  - Stop game (cleanup, return to landing page)
- **REQ-052**: The system SHALL cleanup resources when stopping game

### 2.5 Error Handling

#### 2.5.1 Error Classification
- **REQ-053**: The system SHALL classify errors by type:
  - NETWORK: Connection or download failures
  - INTEGRITY: Checksum verification failures
  - ENGINE_CRASH: WebAssembly runtime errors
  - STORAGE: IndexedDB or quota errors
  - BROWSER_COMPATIBILITY: Missing browser features
  - UNKNOWN: Unclassified errors
- **REQ-054**: Each error type SHALL have a recovery strategy

#### 2.5.2 Error Recovery
- **REQ-055**: The system SHALL provide recovery actions:
  - RETRY: Attempt operation again (with cache clear)
  - RESTART: Reinitialize game from beginning
  - MENU: Return to landing page
  - NONE: No recovery available
- **REQ-056**: The system SHALL log all errors to browser console with:
  - Timestamp
  - Error type
  - Error message
  - Stack trace (if available)
  - Context information

#### 2.5.3 Browser Compatibility
- **REQ-057**: The system SHALL check for required browser features:
  - WebAssembly support
  - IndexedDB support
  - Web Crypto API support
  - Canvas API support
  - Pointer Lock API support (warn if missing)
- **REQ-058**: The system SHALL display error if required features are missing
- **REQ-059**: The system SHALL suggest alternative browsers if incompatible

### 2.6 Performance Monitoring

#### 2.6.1 Metrics Collection
- **REQ-060**: The system SHALL track performance metrics:
  - Frames per second (FPS)
  - Memory usage (if available)
  - Load times for each phase
- **REQ-061**: FPS SHALL be calculated using requestAnimationFrame
- **REQ-062**: Metrics SHALL be updated every second
- **REQ-063**: Metrics SHALL be accessible via debug mode

#### 2.6.2 Performance Reporting
- **REQ-064**: The system SHALL provide a performance report with:
  - Current FPS
  - Memory usage
  - Download time
  - Verification time
  - Initialization time
- **REQ-065**: Performance data SHALL be logged to console

## 3. Non-Functional Requirements

### 3.1 Performance
- **REQ-066**: Asset downloads SHALL show progress updates at minimum 100ms intervals
- **REQ-067**: UI updates SHALL not block main thread
- **REQ-068**: Application bundle SHALL be < 200KB (gzipped)
- **REQ-069**: Application SHALL load in < 3 seconds on broadband connection
- **REQ-070**: FPS counter SHALL update without impacting game performance

### 3.2 Usability
- **REQ-071**: UI SHALL follow dark theme aesthetic matching DOOM
- **REQ-072**: All interactive elements SHALL have hover and focus states
- **REQ-073**: Loading feedback SHALL be clear and informative
- **REQ-074**: Error messages SHALL be user-friendly and actionable
- **REQ-075**: Interface SHALL be responsive and work on mobile devices (view only)

### 3.3 Accessibility
- **REQ-076**: All interactive elements SHALL be keyboard navigable
- **REQ-077**: All images SHALL have alt text
- **REQ-078**: UI components SHALL have ARIA labels where appropriate
- **REQ-079**: Color contrast SHALL meet WCAG 2.1 AA standards
- **REQ-080**: Focus indicators SHALL be clearly visible

### 3.4 Browser Support
- **REQ-081**: Application SHALL support:
  - Chrome 90+
  - Firefox 88+
  - Safari 14+
  - Edge 90+
- **REQ-082**: Application SHALL gracefully degrade on older browsers
- **REQ-083**: Application SHALL display compatibility warning on unsupported browsers

### 3.5 Storage
- **REQ-084**: IndexedDB database name SHALL be "DoomBrowserPlayer"
- **REQ-085**: WAD files object store SHALL be "wadFiles"
- **REQ-086**: Settings SHALL be stored in localStorage key "doomBrowserPlayerSettings"
- **REQ-087**: System SHALL handle storage quota exceeded errors
- **REQ-088**: System SHALL provide option to clear cache

### 3.6 Security
- **REQ-089**: All external resources SHALL be loaded over HTTPS
- **REQ-090**: File checksums SHALL be verified before use
- **REQ-091**: No user data SHALL be transmitted to external servers
- **REQ-092**: localStorage SHALL be used securely (no sensitive data)

### 3.7 Maintainability
- **REQ-093**: Code SHALL be written in TypeScript with strict mode
- **REQ-094**: Code SHALL follow consistent naming conventions
- **REQ-095**: Components SHALL be modular and reusable
- **REQ-096**: Services SHALL have single responsibility
- **REQ-097**: Code SHALL include JSDoc comments for public APIs

### 3.8 Build and Deployment
- **REQ-098**: Project SHALL use Vite as build tool
- **REQ-099**: Build output SHALL be minified and optimized
- **REQ-100**: Production build SHALL include source maps
- **REQ-101**: Static assets SHALL be optimized for web delivery
- **REQ-102**: Build SHALL support development and production modes

## 4. Legal and Compliance

### 4.1 Licensing
- **REQ-103**: Application SHALL be licensed under GPL-2.0
- **REQ-104**: Application SHALL display license information on landing page
- **REQ-105**: Application SHALL credit Dwasm, PrBoom+, and PrBoomX projects

### 4.2 Content
- **REQ-106**: Application SHALL NOT include commercial DOOM game files
- **REQ-107**: Application SHALL provide links to purchase commercial games
- **REQ-108**: Application SHALL include disclaimer about trademark ownership
- **REQ-109**: Application SHALL respect shareware distribution rights

## 5. Future Enhancements (Out of Scope for v1.0)

- **FUT-001**: Save game management UI
- **FUT-002**: PWAD (mod) upload and management
- **FUT-003**: Multiplayer support via WebSockets
- **FUT-004**: Touchscreen controls for mobile
- **FUT-005**: Social features (leaderboards, achievements)
- **FUT-006**: Advanced graphics settings (texture filtering, etc.)
- **FUT-007**: Demo recording and playback
- **FUT-008**: Cloud save synchronization
