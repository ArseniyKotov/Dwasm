#!/bin/bash
# Build script for compiling Dwasm to WebAssembly
# This script handles the complete build process including GL4ES integration

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
BUILD_DIR="${PROJECT_ROOT}/build"
WASM_DIR="${PROJECT_ROOT}/wasm"
OUTPUT_DIR="${PROJECT_ROOT}/dist"

# GL4ES configuration
GL4ES_PATH="${GL4ES_PATH:-/opt/gl4es/build}"
ENABLE_GL4ES="${ENABLE_GL4ES:-ON}"

# Build type (Release, Debug, MinSizeRel)
BUILD_TYPE="${BUILD_TYPE:-Release}"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Emscripten is available
check_emscripten() {
    log_info "Checking Emscripten installation..."
    
    if ! command -v emcc &> /dev/null; then
        log_error "Emscripten (emcc) not found in PATH"
        log_info "Please install Emscripten SDK or source emsdk_env.sh"
        exit 1
    fi
    
    emcc --version | head -n 1
    log_info "Emscripten found!"
}

# Build native version first to generate prboomx.wad
build_native() {
    log_info "Building native version to generate prboomx.wad..."
    
    local native_build_dir="${PROJECT_ROOT}/build_native"
    
    if [ -f "${native_build_dir}/prboomx.wad" ]; then
        log_info "prboomx.wad already exists, skipping native build"
        return 0
    fi
    
    mkdir -p "$native_build_dir"
    cd "$native_build_dir"
    
    cmake .. -DCMAKE_BUILD_TYPE=Release
    make -j$(nproc)
    
    if [ ! -f "prboomx.wad" ]; then
        log_error "Failed to generate prboomx.wad"
        exit 1
    fi
    
    log_info "Native build complete, prboomx.wad generated"
}

# Copy required files to wasm/fs directory
prepare_wasm_fs() {
    log_info "Preparing wasm/fs directory..."
    
    local native_wad="${PROJECT_ROOT}/build_native/prboomx.wad"
    local wasm_fs="${WASM_DIR}/fs"
    
    mkdir -p "$wasm_fs"
    
    # Copy prboomx.wad
    if [ -f "$native_wad" ]; then
        cp "$native_wad" "$wasm_fs/"
        log_info "Copied prboomx.wad to wasm/fs/"
    else
        log_error "prboomx.wad not found at $native_wad"
        exit 1
    fi
    
    # Check for IWAD files
    local iwad_count=$(find "$wasm_fs" -iname "*.wad" ! -name "prboomx.wad" | wc -l)
    if [ "$iwad_count" -eq 0 ]; then
        log_warn "No IWAD files found in wasm/fs/"
        log_warn "Please add a DOOM IWAD file (e.g., doom1.wad, doom2.wad, freedoom1.wad)"
    fi
}

# Build WebAssembly version
build_wasm() {
    log_info "Building WebAssembly version..."
    
    mkdir -p "$BUILD_DIR"
    cd "$BUILD_DIR"
    
    local cmake_args="-DCMAKE_BUILD_TYPE=$BUILD_TYPE"
    
    # Add GL4ES path if enabled
    if [ "$ENABLE_GL4ES" = "ON" ] && [ -d "$GL4ES_PATH" ]; then
        log_info "GL4ES support enabled (path: $GL4ES_PATH)"
        cmake_args="$cmake_args -DGL4ES_PATH=$GL4ES_PATH"
    else
        log_warn "GL4ES support disabled"
    fi
    
    log_info "Running CMake configuration..."
    emcmake cmake .. $cmake_args
    
    log_info "Compiling Dwasm to WebAssembly..."
    emmake make -j$(nproc)
    
    if [ ! -f "index.wasm" ]; then
        log_error "Build failed: index.wasm not found"
        exit 1
    fi
    
    log_info "WebAssembly build complete!"
}

# Verify build outputs
verify_build() {
    log_info "Verifying build outputs..."
    
    local required_files=("index.html" "index.js" "index.wasm" "index.data")
    local all_found=true
    
    for file in "${required_files[@]}"; do
        if [ -f "$BUILD_DIR/$file" ]; then
            log_info "✓ $file ($(du -h "$BUILD_DIR/$file" | cut -f1))"
        else
            log_error "✗ $file (missing)"
            all_found=false
        fi
    done
    
    if [ "$all_found" = false ]; then
        log_error "Build verification failed: some required files are missing"
        exit 1
    fi
    
    log_info "Build verification passed!"
}

# Copy build outputs to distribution directory
prepare_dist() {
    log_info "Preparing distribution directory..."
    
    mkdir -p "$OUTPUT_DIR"
    
    # Copy built files
    cp "$BUILD_DIR/index.html" "$OUTPUT_DIR/"
    cp "$BUILD_DIR/index.js" "$OUTPUT_DIR/"
    cp "$BUILD_DIR/index.wasm" "$OUTPUT_DIR/"
    cp "$BUILD_DIR/index.data" "$OUTPUT_DIR/"
    
    # Copy any additional assets
    if [ -d "${PROJECT_ROOT}/assets" ]; then
        cp -r "${PROJECT_ROOT}/assets" "$OUTPUT_DIR/"
    fi
    
    log_info "Distribution files prepared in $OUTPUT_DIR"
}

# Display build summary
build_summary() {
    log_info "=========================================="
    log_info "Build Summary"
    log_info "=========================================="
    log_info "Build Type: $BUILD_TYPE"
    log_info "GL4ES Support: $ENABLE_GL4ES"
    log_info "Output Directory: $OUTPUT_DIR"
    log_info ""
    log_info "Build artifacts:"
    du -h "$OUTPUT_DIR"/* 2>/dev/null || true
    log_info "=========================================="
}

# Main build process
main() {
    log_info "Starting Dwasm WebAssembly build process..."
    log_info "Project root: $PROJECT_ROOT"
    
    check_emscripten
    build_native
    prepare_wasm_fs
    build_wasm
    verify_build
    prepare_dist
    build_summary
    
    log_info "Build completed successfully!"
}

# Run main function
main "$@"
