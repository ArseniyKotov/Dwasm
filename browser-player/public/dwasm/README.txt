Dwasm Engine Integration
=========================

To integrate the Dwasm WebAssembly engine:

1. Build Dwasm following the instructions in the main README.md
2. Copy the following files from your Dwasm build directory to this folder:
   - index.js
   - index.wasm
   - index.data
   - prboomx.wad

The browser player will automatically load these files when a game is started.

Build Instructions:
-------------------
From the main Dwasm directory:

mkdir build
cd build
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
make

Then copy:
- build/index.html (not needed)
- build/index.js -> public/dwasm/index.js
- build/index.wasm -> public/dwasm/index.wasm
- build/index.data -> public/dwasm/index.data
- build_native/prboomx.wad -> public/dwasm/prboomx.wad (if not already in index.data)
