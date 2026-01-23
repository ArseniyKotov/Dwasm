# User Guide - Dwasm Web Platform

Welcome to Dwasm, a web-based platform for playing DOOM and DOOM-compatible games directly in your browser using WebAssembly technology.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Uploading WAD Files](#uploading-wad-files)
3. [Playing Games](#playing-games)
4. [Save Games](#save-games)
5. [Controls](#controls)
6. [Settings](#settings)
7. [Troubleshooting](#troubleshooting)
8. [FAQ](#faq)

## Getting Started

### System Requirements

**Minimum Requirements:**
- Modern web browser (Chrome 90+, Firefox 88+, Safari 15+, Edge 90+)
- 2 GB RAM
- Stable internet connection for initial load
- Keyboard or gamepad

**Recommended:**
- Chrome 100+ or Firefox 100+
- 4 GB RAM
- Dedicated graphics
- Wired keyboard or gaming controller

### Browser Compatibility

| Browser | Desktop | Mobile | Notes |
|---------|---------|--------|-------|
| Chrome | ✅ | ✅ | Best performance |
| Firefox | ✅ | ✅ | Excellent compatibility |
| Safari | ✅ | ✅ | Requires iOS 15+ |
| Edge | ✅ | ⚠️ | Use desktop version |

### First-Time Setup

1. **Visit the Platform**
   - Navigate to the Dwasm website
   - Wait for the platform to load (~5-10 seconds)

2. **Allow Storage Permissions**
   - The platform needs storage permission to save your game data
   - Click "Allow" when prompted for storage access

3. **Upload a WAD File**
   - You need a DOOM WAD file to play
   - See [Uploading WAD Files](#uploading-wad-files) for details

## Uploading WAD Files

### What is a WAD File?

A WAD (Where's All the Data) file contains all game assets for DOOM, including:
- Levels and maps
- Graphics and sprites
- Sound effects and music
- Game logic and data

### Types of WAD Files

1. **IWAD (Internal WAD)**
   - Complete game data
   - Examples: DOOM, DOOM II, Final DOOM, FreeDoom
   - Required to play

2. **PWAD (Patch WAD)**
   - Add-on or modification
   - Custom levels, graphics, or gameplay changes
   - Requires an IWAD to work

### Where to Get WAD Files

**Official Sources:**
- Steam: Purchase DOOM or DOOM II
- GOG.com: DRM-free versions
- Bethesda Store: Official releases

**Free Alternatives:**
- FreeDoom: Free open-source DOOM-compatible IWAD
- Download from: https://freedoom.github.io/

**Custom WADs:**
- Doomworld: https://www.doomworld.com/idgames/
- ModDB: https://www.moddb.com/games/doom
- /idgames archive: https://www.doomworld.com/idgames/

### How to Upload

1. **Click "Upload WAD"**
   - Located on the main screen
   - Or use the file menu

2. **Select Your File**
   - Choose a WAD file from your computer
   - File should be .wad or .WAD extension
   - Maximum size: 50 MB (for most WADs)

3. **Wait for Validation**
   - The platform validates the WAD file
   - Shows file information:
     - Type (IWAD or PWAD)
     - Number of maps
     - File size
     - Required features

4. **Confirm Upload**
   - Review the information
   - Click "Load WAD" to proceed
   - File is stored locally in your browser

### Multiple WAD Files

You can load multiple WAD files together:

1. **Load IWAD First**
   - Always load the main IWAD file first
   - Example: DOOM2.WAD

2. **Add PWADs**
   - Click "Add PWAD" to load additional files
   - PWADs modify or extend the base game
   - Load order matters!

3. **Maximum Files**
   - Recommended: 1 IWAD + up to 5 PWADs
   - More files may slow performance

### Validation Errors

If upload fails, check:

- **Invalid WAD format**: File is corrupted or not a valid WAD
- **Missing required lumps**: WAD is incomplete
- **File too large**: Exceeds size limit
- **Storage full**: Clear some save games or old WADs

## Playing Games

### Starting a New Game

1. **Select Difficulty**
   - I'm Too Young To Die (Easy)
   - Hey, Not Too Rough (Normal)
   - Hurt Me Plenty (Medium)
   - Ultra-Violence (Hard)
   - Nightmare! (Very Hard)

2. **Choose Episode/Level**
   - DOOM: 4 episodes (E1-E4)
   - DOOM II: 32 levels (MAP01-MAP32)
   - Custom WADs: Varies

3. **Start Playing**
   - Click "Start Game"
   - Game initializes in ~2-5 seconds
   - Controls activate once loaded

### Game Display

**Full Screen Mode:**
- Press F11 or click fullscreen button
- Recommended for best experience
- Press ESC to exit

**Resolution:**
- Auto-scales to your screen
- Maintains 4:3 aspect ratio
- Adjustable in settings

**Performance:**
- Target: 60 FPS
- Shows FPS counter (optional)
- Reduce quality if experiencing lag

## Save Games

### Saving Your Progress

1. **Quick Save**
   - Press F6 during gameplay
   - Saves to slot "Quick Save"
   - Overwrites previous quick save

2. **Save to Slot**
   - Press ESC for menu
   - Select "Save Game"
   - Choose slot (1-8)
   - Enter description (optional)

3. **Auto-Save**
   - Platform auto-saves progress
   - Saves at level completion
   - Saves when exiting game

### Loading Saved Games

1. **Quick Load**
   - Press F9 during gameplay
   - Loads most recent quick save

2. **Load from Slot**
   - Press ESC for menu
   - Select "Load Game"
   - Choose saved game
   - Click "Load"

### Managing Save Files

**View Save Games:**
- Access from main menu
- Shows all saved games
- Displays: Date, time, level, WAD file

**Export Save:**
- Backup saves to your computer
- Click "Export" next to save slot
- Downloads .sav file

**Import Save:**
- Restore saves from backup
- Click "Import Save"
- Select .sav file from computer

**Delete Save:**
- Remove unwanted saves
- Click "Delete" next to save slot
- Confirms before deletion
- Frees up storage space

### Save File Compatibility

- Saves are WAD-specific
- Different WADs = different saves
- Mixing WADs may break saves
- Use same WAD combination when loading

## Controls

### Keyboard Controls (Default)

**Movement:**
- `W` / `↑`: Move forward
- `S` / `↓`: Move backward
- `A`: Strafe left
- `D`: Strafe right
- `←`: Turn left
- `→`: Turn right

**Actions:**
- `Ctrl`: Fire weapon
- `Space`: Use/Open doors
- `Alt`: Strafe modifier
- `Shift`: Run

**Weapons:**
- `1-7`: Select weapon (1=Fist, 2=Pistol, etc.)
- `Mouse Wheel`: Cycle weapons

**Game:**
- `ESC`: Menu
- `F6`: Quick save
- `F9`: Quick load
- `F11`: Fullscreen
- `Tab`: Automap

**Automap:**
- `+` / `-`: Zoom in/out
- `F`: Follow mode
- `G`: Show grid
- `M`: Add mark

### Mouse Controls

- **Movement**: Move mouse to look/turn
- **Left Click**: Fire weapon
- **Right Click**: Use/Open
- **Wheel**: Change weapon

### Touch Controls (Mobile)

- **Virtual Joystick**: Left side - Movement
- **Action Buttons**: Right side - Fire, Use, etc.
- **Swipe**: Look around
- **Pinch**: Menu/Pause

### Gamepad Controls

Connect a gamepad for console-style controls:

- **Left Stick**: Move
- **Right Stick**: Look/Turn
- **A/Cross**: Use/Open
- **X/Square**: Fire
- **Bumpers**: Change weapon
- **Start**: Menu

### Customizing Controls

1. **Access Settings**
   - Main menu → Settings → Controls

2. **Remap Keys**
   - Click action to remap
   - Press new key
   - Save changes

3. **Mouse Sensitivity**
   - Adjust in Settings → Controls
   - Range: 1-10
   - Default: 5

4. **Invert Y-Axis**
   - Settings → Controls → Invert Mouse
   - Toggle on/off

## Settings

### Video Settings

**Resolution:**
- Auto (recommended)
- 640x400
- 800x600
- 1024x768
- Native

**Quality:**
- Low: Best performance
- Medium: Balanced
- High: Best visuals

**Display Options:**
- Fullscreen mode
- V-Sync
- FPS counter
- Crosshair

### Audio Settings

**Volume:**
- Master: Overall volume
- Music: Background music
- Sound Effects: Weapons, enemies
- Range: 0-100%

**Audio Options:**
- Mono/Stereo
- Sample rate
- Music format (MIDI/OGG)

### Gameplay Settings

**Difficulty:**
- Change anytime from menu
- Affects enemy count and damage

**Game Options:**
- Always run
- Auto-aim
- Free look
- Crosshair

### Accessibility

**Visual:**
- Colorblind mode
- High contrast
- Increase text size

**Controls:**
- Simplified controls
- Aim assist
- Reduced motion

## Troubleshooting

### Game Won't Load

**Check:**
1. Browser is up to date
2. JavaScript is enabled
3. Cookies/storage not blocked
4. Sufficient storage space

**Try:**
- Clear browser cache
- Reload page (Ctrl+R)
- Try different browser
- Check internet connection

### Poor Performance

**Reduce Quality:**
1. Settings → Video → Quality: Low
2. Lower resolution
3. Disable V-Sync

**Close Other Apps:**
- Close other browser tabs
- Close background applications
- Restart browser

**Check System:**
- RAM usage
- CPU temperature
- Graphics drivers updated

### Audio Issues

**No Sound:**
1. Check browser volume
2. Check system volume
3. Settings → Audio → Unmute
4. Try reloading page

**Crackling/Distorted:**
1. Lower sample rate
2. Disable other audio apps
3. Update audio drivers

### Save Game Issues

**Can't Save:**
- Check storage space
- Allow storage permission
- Try different slot

**Can't Load:**
- Verify WAD files match
- Check save file integrity
- Try exporting/importing save

### Controls Not Working

**Check:**
1. Browser has focus
2. Keyboard layout correct
3. No conflicting extensions
4. Gamepad connected properly

**Reset:**
- Settings → Controls → Reset to Default

## FAQ

### General Questions

**Q: Do I need to install anything?**
A: No, Dwasm runs entirely in your browser. No installation required.

**Q: Is it free?**
A: Yes, the platform is free. You need to provide your own WAD files.

**Q: Does it work offline?**
A: After initial load, you can play offline. WAD files and saves are stored locally.

**Q: Is my data safe?**
A: All data is stored locally in your browser. Nothing is sent to servers.

**Q: Can I play multiplayer?**
A: Currently, Dwasm supports single-player only.

### Technical Questions

**Q: Why is loading slow?**
A: First load downloads the WASM module (~10-20 MB). Subsequent loads are faster.

**Q: How much storage does it use?**
A: Depends on WAD files. Typical: 10-50 MB per WAD + saves.

**Q: What happens if I clear browser data?**
A: Saves and WAD files will be deleted. Export saves regularly!

**Q: Can I use DOOM WADs from Steam?**
A: Yes! Find DOOM.WAD or DOOM2.WAD in your Steam installation folder.

**Q: What about mods and total conversions?**
A: Most PWADs work! Some very large or complex mods may have issues.

### Gameplay Questions

**Q: How do I change difficulty mid-game?**
A: Pause (ESC) → Options → Difficulty

**Q: Can I skip levels?**
A: Use cheat codes or load a save game from that level.

**Q: Are cheats available?**
A: Yes! Classic DOOM cheat codes work. (IDDQD, IDKFA, etc.)

**Q: How do I access the automap?**
A: Press Tab during gameplay.

**Q: Can I use custom textures/sprites?**
A: Yes, if included in your PWAD file.

### Support

**Still Having Issues?**

- Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for detailed solutions
- Visit our GitHub: https://github.com/ArseniyKotov/Dwasm
- Report bugs: Create an issue on GitHub
- Community forums: [Link to forums]

**Legal Notice:**

DOOM and related games are © id Software. Dwasm is an independent project and is not affiliated with or endorsed by id Software or Bethesda.

---

**Version:** 5.0.0 (Phase 5: Deployment and Launch)  
**Last Updated:** January 2026  
**Platform:** Dwasm Web Hosting Platform
