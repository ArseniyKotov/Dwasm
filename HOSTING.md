# Hosting Dwasm on a Website

This guide explains how to build and deploy Dwasm (Doom WebAssembly) to a web server so you can play Doom in your browser.

## Prerequisites

- **Emscripten SDK (EMSDK)**: Required to compile C code to WebAssembly
  Install from: https://emscripten.org/docs/getting_started/downloads.html

- **CMake**: Build system generator (version 3.10+)

- **An IWAD file**: The game data file. Options include:
  - `freedoom2.wad` - Free and open source (https://freedoom.github.io/)
  - `doom.wad` or `doom2.wad` - Original game files if you own them

## Build Steps

### Step 1: Build Native Version

First, build the native version to generate the required `prboomx.wad` file:

```bash
mkdir build_native
cd build_native
cmake .. -DCMAKE_BUILD_TYPE=Release
make
cd ..
```

This creates `build_native/prboomx.wad` (~470KB), which contains essential game resources.

### Step 2: Prepare the WASM Filesystem

Copy the required files into the WASM filesystem directory:

```bash
# Copy the generated WAD file
cp build_native/prboomx.wad wasm/fs/

# Copy your IWAD game file (use lowercase filename)
cp /path/to/your/freedoom2.wad wasm/fs/
# or: cp /path/to/your/doom2.wad wasm/fs/
```

**Note:** IWAD filenames must be lowercase (e.g., `doom.wad`, not `DOOM.WAD`).

### Step 3: Build the WASM Version

```bash
mkdir build
cd build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
make
```

After building, you'll have these files in the `build/` directory:

| File | Description |
|------|-------------|
| `index.html` | Main web page |
| `index.js` | Emscripten JavaScript runtime |
| `index.wasm` | Compiled WebAssembly binary |
| `index.data` | Preloaded filesystem (WADs, config) |

## Deployment Options

### Option 1: GitHub Pages (Free)

1. Create a `gh-pages` branch:
   ```bash
   git checkout --orphan gh-pages
   git rm -rf .
   ```

2. Copy the build files:
   ```bash
   cp ../build/index.html .
   cp ../build/index.js .
   cp ../build/index.wasm .
   cp ../build/index.data .
   ```

3. Commit and push:
   ```bash
   git add .
   git commit -m "Deploy Dwasm"
   git push origin gh-pages
   ```

4. Enable GitHub Pages in your repository settings (Settings → Pages → Source: `gh-pages` branch)

5. Access your game at: `https://yourusername.github.io/your-repo-name/`

### Option 2: Netlify

1. Build locally using the steps above
2. Drag and drop the `build/` folder to https://app.netlify.com/drop
3. Your site will be live instantly with a random URL

Or connect your repository:
1. Link your GitHub repo in Netlify
2. Set build command: `mkdir build_native && cd build_native && cmake .. && make && cd .. && cp build_native/prboomx.wad wasm/fs/ && mkdir build && cd build && emcmake cmake .. -DCMAKE_BUILD_TYPE=Release && make`
3. Set publish directory: `build`

### Option 3: Vercel / Cloudflare Pages / S3

Upload the four build files (`index.html`, `index.js`, `index.wasm`, `index.data`) to your static hosting provider of choice.

### Option 4: Self-Hosted Web Server

Copy the build files to your web server's document root:

```bash
scp build/index.* user@yourserver:/var/www/html/doom/
```

## Server Configuration

### Required: WASM MIME Type

Ensure your server serves `.wasm` files with the correct MIME type:

**Apache** (`.htaccess`):
```apache
AddType application/wasm .wasm
```

**Nginx**:
```nginx
types {
    application/wasm wasm;
}
```

### Recommended: Compression

Enable gzip or brotli compression for better load times:

**Nginx**:
```nginx
gzip on;
gzip_types application/javascript application/wasm;
```

### Optional: Caching

Set cache headers for static assets:

```nginx
location ~* \.(wasm|js|data)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## URL Parameters

You can pass command-line arguments to Doom via URL query parameters:

| URL | Effect |
|-----|--------|
| `?-warp&1&2` | Start at Episode 1, Map 2 |
| `?-skill&4` | Set difficulty to Ultra-Violence |
| `?-fast` | Fast monsters mode |
| `?-nomonsters` | No monsters |

Example: `https://yoursite.com/doom/?-warp&1&8&-skill&5`

## Troubleshooting

### "Failed to fetch" or CORS errors
- Ensure all four files are in the same directory
- Check that your server allows serving these file types
- If loading from a different domain, configure CORS headers

### Game doesn't load / black screen
- Check browser console for errors (F12 → Console)
- Verify the `.wasm` MIME type is set correctly
- Ensure `index.data` contains your IWAD file

### No sound
- Click on the game canvas first (browsers require user interaction for audio)
- Check that your browser supports Web Audio API

### Save games not persisting
- The game uses IndexedDB for browser storage
- Ensure your browser allows site data storage
- Private/incognito mode may prevent saves from persisting

## File Size Optimization

The default build is around 1-2MB compressed. To reduce size:

1. Use gzip/brotli compression on your server
2. Minimize IWAD size (Freedoom is smaller than commercial WADs)
3. Strip unnecessary PWADs from `wasm/fs/`

## Live Demo

See a working deployment at: https://gmh-code.github.io/dwasm/
