#!/bin/bash
# Asset optimization script
# Handles compression (gzip/brotli), JS minification, and image optimization

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DIST_DIR="${DIST_DIR:-${PROJECT_ROOT}/dist}"

# Compression settings
GZIP_LEVEL="${GZIP_LEVEL:-9}"
BROTLI_QUALITY="${BROTLI_QUALITY:-11}"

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

# Minify JavaScript files
minify_javascript() {
    log_info "Minifying JavaScript files..."
    
    local js_files=$(find "$DIST_DIR" -name "*.js" ! -name "*.min.js")
    
    if [ -z "$js_files" ]; then
        log_warn "No JavaScript files found to minify"
        return
    fi
    
    for js_file in $js_files; do
        local original_size=$(stat -f%z "$js_file" 2>/dev/null || stat -c%s "$js_file" 2>/dev/null)
        
        # Check if terser is available
        if command -v terser &> /dev/null; then
            log_info "Minifying $(basename "$js_file") with terser..."
            terser "$js_file" \
                --compress \
                --mangle \
                --output "${js_file}.tmp"
            
            mv "${js_file}.tmp" "$js_file"
            
            local new_size=$(stat -f%z "$js_file" 2>/dev/null || stat -c%s "$js_file" 2>/dev/null)
            local reduction=$(( (original_size - new_size) * 100 / original_size ))
            log_info "✓ $(basename "$js_file"): $original_size → $new_size bytes (-${reduction}%)"
        elif command -v esbuild &> /dev/null; then
            log_info "Minifying $(basename "$js_file") with esbuild..."
            esbuild "$js_file" --minify --outfile="${js_file}.tmp"
            
            mv "${js_file}.tmp" "$js_file"
            
            local new_size=$(stat -f%z "$js_file" 2>/dev/null || stat -c%s "$js_file" 2>/dev/null)
            local reduction=$(( (original_size - new_size) * 100 / original_size ))
            log_info "✓ $(basename "$js_file"): $original_size → $new_size bytes (-${reduction}%)"
        else
            log_warn "No JS minifier found (terser or esbuild), skipping minification"
            break
        fi
    done
}

# Minify HTML files
minify_html() {
    log_info "Minifying HTML files..."
    
    local html_files=$(find "$DIST_DIR" -name "*.html")
    
    if [ -z "$html_files" ]; then
        log_warn "No HTML files found to minify"
        return
    fi
    
    if ! command -v html-minifier-terser &> /dev/null; then
        log_warn "html-minifier-terser not found, skipping HTML minification"
        return
    fi
    
    for html_file in $html_files; do
        local original_size=$(stat -f%z "$html_file" 2>/dev/null || stat -c%s "$html_file" 2>/dev/null)
        
        log_info "Minifying $(basename "$html_file")..."
        html-minifier-terser \
            --collapse-whitespace \
            --remove-comments \
            --minify-js true \
            --minify-css true \
            "$html_file" \
            -o "${html_file}.tmp"
        
        mv "${html_file}.tmp" "$html_file"
        
        local new_size=$(stat -f%z "$html_file" 2>/dev/null || stat -c%s "$html_file" 2>/dev/null)
        local reduction=$(( (original_size - new_size) * 100 / original_size ))
        log_info "✓ $(basename "$html_file"): $original_size → $new_size bytes (-${reduction}%)"
    done
}

# Optimize images
optimize_images() {
    log_info "Optimizing images..."
    
    # Optimize PNG files
    local png_files=$(find "$DIST_DIR" -name "*.png" 2>/dev/null)
    if [ -n "$png_files" ]; then
        if command -v optipng &> /dev/null; then
            log_info "Optimizing PNG files with optipng..."
            for png in $png_files; do
                local original_size=$(stat -f%z "$png" 2>/dev/null || stat -c%s "$png" 2>/dev/null)
                optipng -o7 -quiet "$png" 2>/dev/null || true
                local new_size=$(stat -f%z "$png" 2>/dev/null || stat -c%s "$png" 2>/dev/null)
                if [ "$original_size" -ne "$new_size" ]; then
                    local reduction=$(( (original_size - new_size) * 100 / original_size ))
                    log_info "✓ $(basename "$png"): $original_size → $new_size bytes (-${reduction}%)"
                fi
            done
        else
            log_warn "optipng not found, skipping PNG optimization"
        fi
    fi
    
    # Optimize JPEG files
    local jpg_files=$(find "$DIST_DIR" \( -name "*.jpg" -o -name "*.jpeg" \) 2>/dev/null)
    if [ -n "$jpg_files" ]; then
        if command -v jpegoptim &> /dev/null; then
            log_info "Optimizing JPEG files with jpegoptim..."
            for jpg in $jpg_files; do
                jpegoptim --strip-all --quiet "$jpg" 2>/dev/null || true
            done
        else
            log_warn "jpegoptim not found, skipping JPEG optimization"
        fi
    fi
}

# Compress files with gzip
compress_gzip() {
    log_info "Compressing files with gzip (level $GZIP_LEVEL)..."
    
    local files=$(find "$DIST_DIR" -type f \( -name "*.html" -o -name "*.js" -o -name "*.wasm" -o -name "*.data" -o -name "*.css" \))
    
    if [ -z "$files" ]; then
        log_warn "No files found to compress"
        return
    fi
    
    for file in $files; do
        if [ -f "${file}.gz" ]; then
            rm "${file}.gz"
        fi
        
        gzip -c -$GZIP_LEVEL "$file" > "${file}.gz"
        
        local original_size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
        local compressed_size=$(stat -f%z "${file}.gz" 2>/dev/null || stat -c%s "${file}.gz" 2>/dev/null)
        local reduction=$(( (original_size - compressed_size) * 100 / original_size ))
        
        log_info "✓ $(basename "$file"): $original_size → $compressed_size bytes (-${reduction}%) [gzip]"
    done
}

# Compress files with brotli
compress_brotli() {
    log_info "Compressing files with brotli (quality $BROTLI_QUALITY)..."
    
    if ! command -v brotli &> /dev/null; then
        log_warn "brotli not found, skipping brotli compression"
        return
    fi
    
    local files=$(find "$DIST_DIR" -type f \( -name "*.html" -o -name "*.js" -o -name "*.wasm" -o -name "*.data" -o -name "*.css" \))
    
    if [ -z "$files" ]; then
        log_warn "No files found to compress"
        return
    fi
    
    for file in $files; do
        if [ -f "${file}.br" ]; then
            rm "${file}.br"
        fi
        
        brotli -q $BROTLI_QUALITY -o "${file}.br" "$file"
        
        local original_size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
        local compressed_size=$(stat -f%z "${file}.br" 2>/dev/null || stat -c%s "${file}.br" 2>/dev/null)
        local reduction=$(( (original_size - compressed_size) * 100 / original_size ))
        
        log_info "✓ $(basename "$file"): $original_size → $compressed_size bytes (-${reduction}%) [brotli]"
    done
}

# Generate asset manifest
generate_manifest() {
    log_info "Generating asset manifest..."
    
    local manifest_file="${DIST_DIR}/manifest.json"
    
    cat > "$manifest_file" << EOF
{
  "generated": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "assets": [
EOF
    
    local first=true
    for file in $(find "$DIST_DIR" -type f ! -name "manifest.json" | sort); do
        local rel_path="${file#$DIST_DIR/}"
        local size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
        local hash=$(sha256sum "$file" 2>/dev/null | cut -d' ' -f1 || shasum -a 256 "$file" | cut -d' ' -f1)
        
        if [ "$first" = true ]; then
            first=false
        else
            echo "," >> "$manifest_file"
        fi
        
        cat >> "$manifest_file" << EOF
    {
      "path": "$rel_path",
      "size": $size,
      "hash": "$hash"
    }
EOF
    done
    
    cat >> "$manifest_file" << EOF

  ]
}
EOF
    
    log_info "Asset manifest generated: $manifest_file"
}

# Display optimization summary
optimization_summary() {
    log_info "=========================================="
    log_info "Optimization Summary"
    log_info "=========================================="
    log_info "Distribution Directory: $DIST_DIR"
    log_info ""
    
    # Count file types
    local html_count=$(find "$DIST_DIR" -name "*.html" -type f | wc -l)
    local js_count=$(find "$DIST_DIR" -name "*.js" -type f | wc -l)
    local wasm_count=$(find "$DIST_DIR" -name "*.wasm" -type f | wc -l)
    local gz_count=$(find "$DIST_DIR" -name "*.gz" -type f | wc -l)
    local br_count=$(find "$DIST_DIR" -name "*.br" -type f | wc -l)
    
    log_info "Files processed:"
    log_info "  HTML: $html_count"
    log_info "  JavaScript: $js_count"
    log_info "  WebAssembly: $wasm_count"
    log_info "  Gzip compressed: $gz_count"
    log_info "  Brotli compressed: $br_count"
    log_info ""
    
    # Calculate total size
    local total_size=$(du -sh "$DIST_DIR" | cut -f1)
    log_info "Total distribution size: $total_size"
    log_info "=========================================="
}

# Main optimization process
main() {
    log_info "Starting asset optimization process..."
    
    if [ ! -d "$DIST_DIR" ]; then
        log_error "Distribution directory not found: $DIST_DIR"
        exit 1
    fi
    
    minify_javascript
    minify_html
    optimize_images
    compress_gzip
    compress_brotli
    generate_manifest
    optimization_summary
    
    log_info "Asset optimization completed successfully!"
}

# Run main function
main "$@"
