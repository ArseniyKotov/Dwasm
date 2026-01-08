# Quick Start Guide - DOOM Browser Player

## Getting Started in 5 Minutes

### 1. Install Dependencies
```bash
cd /projects/sandbox/Dwasm/browser-player
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The application will open at `http://localhost:3000`

### 3. (Optional) Add Dwasm Engine

If you want the game to actually run, you need the Dwasm engine:

```bash
# From the main Dwasm directory
mkdir build && cd build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
make

# Copy files to browser-player
cp index.js ../browser-player/public/dwasm/
cp index.wasm ../browser-player/public/dwasm/
cp index.data ../browser-player/public/dwasm/
```

## Project Structure at a Glance

```
browser-player/
├── src/
│   ├── components/      # 6 UI components
│   ├── services/        # 4 core services  
│   ├── config/          # Game catalog
│   ├── types/           # TypeScript types
│   ├── styles/          # CSS files
│   └── main.ts          # App entry point
├── public/
│   ├── assets/          # Static files
│   └── dwasm/           # Dwasm engine (add here)
├── index.html           # HTML entry
├── package.json         # Dependencies
└── vite.config.ts       # Build config
```

## Key Commands

```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run preview       # Preview production build
npm run type-check    # Check TypeScript types
```

## Key Files to Know

| File | Purpose |
|------|---------|
| `src/main.ts` | Application entry point and main logic |
| `src/services/StateCoordinator.ts` | State machine and lifecycle |
| `src/services/AssetManager.ts` | Download and cache management |
| `src/config/gameCatalog.ts` | Available games configuration |
| `src/types/index.ts` | TypeScript type definitions |

## How It Works

1. **User visits landing page** → Sees available games
2. **User selects a game** → Starts download process
3. **AssetManager downloads IWAD** → Shows progress
4. **Verifies checksum** → Ensures file integrity
5. **Caches in IndexedDB** → For next time
6. **Mounts to virtual FS** → For Dwasm engine
7. **Initializes Dwasm** → Starts game
8. **Game runs** → User plays!

## State Flow

```
LANDING → LOADING → PLAYING ⇄ PAUSED
              ↓         ↓        ↓
            ERROR ←────────────────
```

## Common Tasks

### Add a New Game

Edit `src/config/gameCatalog.ts`:

```typescript
{
  id: 'my-game',
  title: 'My DOOM Game',
  iwadUrl: 'https://example.com/game.wad',
  iwadFilename: 'game.wad',
  checksum: 'sha256-hash-here',
  size: 1234567,
  coverArt: '/assets/covers/mygame.jpg',
  description: 'Description here',
  legalInfo: 'Legal info here',
  purchaseUrl: 'https://store.example.com'
}
```

### Customize Styles

Main color variables in `src/styles/main.css`:

```css
--accent-red: #ff3030;     /* Change red color */
--accent-yellow: #ffff80;  /* Change yellow color */
--bg-primary: #0a0a0a;     /* Change background */
```

### Add Custom Settings

1. Add to Settings interface in `src/types/index.ts`
2. Update SettingsPanel component in `src/components/SettingsPanel.ts`
3. Apply settings in `src/main.ts` applySettings() method

## Troubleshooting

### "Module not found" errors
```bash
npm install
```

### Build fails
```bash
rm -rf node_modules package-lock.json
npm install
```

### TypeScript errors
```bash
npm run type-check
```

### Port 3000 already in use
Edit `vite.config.ts` and change the port number

## Browser DevTools Tips

- **Console**: See all state transitions and logs
- **Application → IndexedDB**: View cached WAD files
- **Application → LocalStorage**: View settings
- **Network**: Monitor IWAD downloads
- **Performance**: Profile FPS and memory

## Documentation

- `README.md` - Complete user guide
- `requirements.md` - All requirements (109)
- `design.md` - Architecture and design
- `tasks.md` - Implementation tasks
- `IMPLEMENTATION.md` - What's been built

## Need Help?

Check the main documentation files or review the source code - it's well-commented!
