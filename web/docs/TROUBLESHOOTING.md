# Troubleshooting Guide - Dwasm Web Platform

## Table of Contents

1. [Build Issues](#build-issues)
2. [Deployment Issues](#deployment-issues)
3. [WebAssembly Issues](#webassembly-issues)
4. [Browser Compatibility Issues](#browser-compatibility-issues)
5. [Performance Issues](#performance-issues)
6. [Storage Issues](#storage-issues)
7. [Network Issues](#network-issues)
8. [Security Issues](#security-issues)

## Build Issues

### Issue: Build fails with "Emscripten not found"

**Symptoms:**
```
Error: Emscripten SDK not found
CMake Error: Could not find Emscripten compiler
```

**Solution:**
```bash
# Install Emscripten SDK
git clone https://github.com/emscripten-core/emsdk.git
cd emsdk
./emsdk install latest
./emsdk activate latest
source ./emsdk_env.sh

# Add to your shell profile
echo 'source /path/to/emsdk/emsdk_env.sh' >> ~/.bashrc
```

### Issue: CMake configuration fails

**Symptoms:**
```
CMake Error: The source directory does not appear to contain CMakeLists.txt
```

**Solution:**
```bash
# Ensure you're in the correct directory
cd /path/to/Dwasm

# Clean build directory
rm -rf build_native build

# Reconfigure
mkdir build_native
cd build_native
emcmake cmake ..
```

### Issue: Out of memory during build

**Symptoms:**
```
Error: JavaScript heap out of memory
FATAL ERROR: Reached heap limit
```

**Solution:**
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=8192"

# Or run build with more memory
NODE_OPTIONS="--max-old-space-size=8192" npm run build
```

### Issue: Asset optimization fails

**Symptoms:**
```
Error: Failed to compress files
Error: terser minification failed
```

**Solution:**
```bash
# Install dependencies
npm install --save-dev terser html-minifier-terser esbuild

# Run optimization separately
./scripts/optimize-assets.sh

# Check for corrupted files
find dist -type f -size 0
```

### Issue: TypeScript compilation errors

**Symptoms:**
```
error TS2307: Cannot find module '@/types/...'
error TS2339: Property does not exist on type
```

**Solution:**
```bash
# Clear TypeScript cache
rm -rf web/node_modules/.vite
rm -rf web/dist

# Reinstall dependencies
cd web
npm install

# Run type checking
npm run type-check

# Check tsconfig.json paths configuration
cat tsconfig.json
```

## Deployment Issues

### Issue: Netlify build fails

**Symptoms:**
```
Build failed: Command failed with exit code 1
```

**Solution:**

1. Check build logs in Netlify dashboard
2. Verify `netlify.toml` configuration:
```toml
[build]
  publish = "dist"
  command = "npm run build"

[build.environment]
  NODE_VERSION = "20"
```

3. Check environment variables in Netlify dashboard
4. Test build locally:
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Test build locally
netlify build
```

### Issue: Vercel deployment fails

**Symptoms:**
```
Error: Build exceeded maximum duration
Error: Command "npm run build" exited with 1
```

**Solution:**

1. Check Vercel deployment logs
2. Increase build timeout in project settings
3. Optimize build process:
```bash
# Reduce build size
npm run build -- --mode production

# Check build output size
du -sh dist/
```

4. Verify `vercel.json` configuration

### Issue: AWS S3 deployment fails

**Symptoms:**
```
Error: Access Denied
Error: The specified bucket does not exist
```

**Solution:**

```bash
# Check AWS credentials
aws sts get-caller-identity --profile dwasm

# Verify bucket exists
aws s3 ls s3://$S3_BUCKET --profile dwasm

# Check IAM permissions
aws iam get-user --profile dwasm

# Verify bucket policy allows uploads
aws s3api get-bucket-policy --bucket $S3_BUCKET
```

### Issue: CloudFront cache not updating

**Symptoms:**
- Old version still showing after deployment
- Changes not reflected immediately

**Solution:**

```bash
# Create cache invalidation
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
  --paths "/*" \
  --profile dwasm

# Wait for invalidation to complete
aws cloudfront get-invalidation \
  --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
  --id <invalidation-id> \
  --profile dwasm

# Force reload in browser
# Press Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)
```

## WebAssembly Issues

### Issue: WebAssembly module fails to load

**Symptoms:**
```
Error: WebAssembly.instantiate failed
CompileError: WebAssembly.Module(): expected magic word
```

**Solution:**

1. Verify WASM file integrity:
```bash
# Check file exists and has content
ls -lh dist/*.wasm

# Verify it's a valid WASM file
file dist/prboom.wasm
# Should output: WebAssembly (wasm) binary module
```

2. Check MIME type configuration:
```bash
# For Nginx
application/wasm wasm;

# For Apache
AddType application/wasm .wasm
```

3. Verify CORS headers:
```javascript
// Check in browser console
fetch('/prboom.wasm')
  .then(response => console.log(response.headers))
```

4. Check Content-Encoding:
```bash
# If using compressed WASM
curl -I https://your-site.com/prboom.wasm.gz
# Should show: Content-Encoding: gzip
```

### Issue: WebAssembly runtime errors

**Symptoms:**
```
RuntimeError: memory access out of bounds
RuntimeError: unreachable
Error: wasm execution trapped
```

**Solution:**

1. Check memory allocation:
```javascript
// In browser console
window.Module.TOTAL_MEMORY // Check current memory
```

2. Increase WASM memory:
```cmake
# In CMakeLists.txt
set(EMSCRIPTEN_FLAGS "${EMSCRIPTEN_FLAGS} -s TOTAL_MEMORY=256MB")
```

3. Enable assertions for debugging:
```bash
# Rebuild with assertions
emcmake cmake -DCMAKE_BUILD_TYPE=Debug ..
emmake make
```

4. Check browser support:
```javascript
// Verify WebAssembly support
if (typeof WebAssembly === 'undefined') {
  console.error('WebAssembly not supported');
}
```

### Issue: Slow WebAssembly initialization

**Symptoms:**
- Long loading time (>10 seconds)
- Browser becomes unresponsive

**Solution:**

1. Enable streaming compilation:
```javascript
// Check if streaming is enabled
WebAssembly.instantiateStreaming(fetch('module.wasm'))
```

2. Verify compression:
```bash
# Check file sizes
ls -lh dist/*.wasm*

# Ensure compressed versions exist
ls -lh dist/*.wasm.{gz,br}
```

3. Enable caching:
```javascript
// Verify cache headers
Cache-Control: public, max-age=31536000, immutable
```

## Browser Compatibility Issues

### Issue: Works in Chrome but not Firefox/Safari

**Symptoms:**
- Different behavior across browsers
- Features working in some browsers only

**Solution:**

1. Check browser console for errors
2. Verify WebAssembly support:
```javascript
// Check features
console.log('SharedArrayBuffer:', typeof SharedArrayBuffer !== 'undefined');
console.log('WebAssembly:', typeof WebAssembly !== 'undefined');
```

3. Check COOP/COEP headers (required for SharedArrayBuffer):
```
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Opener-Policy: same-origin
```

4. Test with browser-specific polyfills:
```bash
# Install polyfills
npm install --save core-js regenerator-runtime
```

### Issue: Mobile browser issues

**Symptoms:**
- Touch controls not working
- Performance issues on mobile
- Layout problems

**Solution:**

1. Check viewport configuration:
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
```

2. Test touch event handling:
```javascript
// Log touch events
document.addEventListener('touchstart', (e) => {
  console.log('Touch detected:', e.touches.length);
});
```

3. Reduce memory usage for mobile:
```javascript
// Detect mobile and adjust settings
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
if (isMobile) {
  // Use lower quality settings
}
```

## Performance Issues

### Issue: Slow initial load time

**Symptoms:**
- Page takes >5 seconds to load
- Large bundle size
- Slow time to interactive

**Solution:**

1. Check bundle sizes:
```bash
# Analyze bundle
cd web
npm run build -- --mode production
npx vite-bundle-visualizer

# Check total size
du -sh dist/
```

2. Enable code splitting:
```typescript
// In vite.config.ts
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'react-vendor': ['react', 'react-dom'],
        'wasm-loader': ['./src/services/engineLoader'],
      },
    },
  },
}
```

3. Verify compression:
```bash
# Check compression ratios
ls -lh dist/*.{js,wasm} dist/*.{js,wasm}.{gz,br}

# Should see significant reduction
```

4. Enable preloading:
```html
<link rel="preload" href="/prboom.wasm" as="fetch" crossorigin>
<link rel="modulepreload" href="/assets/index.js">
```

### Issue: High memory usage

**Symptoms:**
- Browser tab using >1GB RAM
- Page becomes sluggish over time
- Memory leaks

**Solution:**

1. Profile memory usage:
```javascript
// In browser console
console.memory // Check heap usage
performance.memory // Check detailed stats
```

2. Check for memory leaks:
```javascript
// Use Chrome DevTools → Memory → Take heap snapshot
// Compare snapshots over time
```

3. Cleanup IndexedDB data:
```javascript
// Clear old save files
import { cleanupOldSaves } from './services/saveFileManager';
await cleanupOldSaves();
```

4. Reduce cache size:
```javascript
// Limit cache entries
const CACHE_LIMIT = 50; // MB
```

### Issue: Low frame rate

**Symptoms:**
- FPS drops below 30
- Stuttering gameplay
- Input lag

**Solution:**

1. Check performance metrics:
```javascript
// Monitor FPS
let lastTime = performance.now();
let frames = 0;
function checkFPS() {
  frames++;
  const now = performance.now();
  if (now >= lastTime + 1000) {
    console.log(`FPS: ${frames}`);
    frames = 0;
    lastTime = now;
  }
  requestAnimationFrame(checkFPS);
}
checkFPS();
```

2. Reduce render quality:
```javascript
// Lower resolution
canvas.width = 640;
canvas.height = 400;
```

3. Check for blocking operations:
```javascript
// Use performance marks
performance.mark('operation-start');
// ... operation ...
performance.mark('operation-end');
performance.measure('operation', 'operation-start', 'operation-end');
```

## Storage Issues

### Issue: IndexedDB quota exceeded

**Symptoms:**
```
QuotaExceededError: The quota has been exceeded
DOMException: Failed to execute 'put' on 'IDBObjectStore'
```

**Solution:**

1. Check storage usage:
```javascript
navigator.storage.estimate().then(estimate => {
  console.log(`Using ${estimate.usage} of ${estimate.quota} bytes`);
  console.log(`Percentage: ${(estimate.usage / estimate.quota * 100).toFixed(2)}%`);
});
```

2. Clean up old data:
```javascript
import { cleanupOldSaves } from './services/saveFileManager';
await cleanupOldSaves();
```

3. Request persistent storage:
```javascript
if (navigator.storage && navigator.storage.persist) {
  const isPersisted = await navigator.storage.persist();
  console.log(`Persisted: ${isPersisted}`);
}
```

### Issue: Save files not loading

**Symptoms:**
- Save files disappear
- Load game fails
- Corrupted save data

**Solution:**

1. Check IndexedDB status:
```javascript
// In browser console
indexedDB.databases().then(console.log);
```

2. Verify database integrity:
```javascript
import { db } from './services/database';
const saveFiles = await db.saveFiles.toArray();
console.log('Save files:', saveFiles);
```

3. Export and reimport saves:
```javascript
// Export saves
const saves = await db.saveFiles.toArray();
const backup = JSON.stringify(saves);
localStorage.setItem('saves_backup', backup);

// Clear and reimport
await db.saveFiles.clear();
const savedBackup = JSON.parse(localStorage.getItem('saves_backup'));
await db.saveFiles.bulkAdd(savedBackup);
```

## Network Issues

### Issue: CORS errors

**Symptoms:**
```
Access to fetch at 'https://...' has been blocked by CORS policy
No 'Access-Control-Allow-Origin' header is present
```

**Solution:**

1. Check CORS headers:
```bash
curl -I https://your-site.com/prboom.wasm
# Should include:
# Access-Control-Allow-Origin: *
```

2. Add CORS headers to deployment configuration:

**Netlify:**
```toml
[[headers]]
  for = "/*"
  [headers.values]
    Access-Control-Allow-Origin = "*"
```

**Vercel:**
```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" }
      ]
    }
  ]
}
```

### Issue: Failed to fetch resources

**Symptoms:**
```
TypeError: Failed to fetch
NetworkError: A network error occurred
```

**Solution:**

1. Check network tab in browser DevTools
2. Verify file paths are correct
3. Check CDN status
4. Test with curl:
```bash
curl -I https://your-site.com/prboom.wasm
```

5. Check service worker:
```javascript
// Unregister service worker if problematic
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(registration => registration.unregister());
});
```

## Security Issues

### Issue: Content Security Policy violations

**Symptoms:**
```
Refused to load the script because it violates CSP
Refused to execute inline script
```

**Solution:**

1. Check CSP violations in console
2. Update CSP headers:
```
Content-Security-Policy: 
  default-src 'self'; 
  script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval';
  worker-src 'self' blob:;
```

3. Use nonces for inline scripts (if needed):
```html
<script nonce="random-nonce">
  // inline code
</script>
```

### Issue: Mixed content warnings

**Symptoms:**
```
Mixed Content: The page was loaded over HTTPS, but requested an insecure resource
```

**Solution:**

1. Ensure all resources use HTTPS
2. Add upgrade-insecure-requests:
```
Content-Security-Policy: upgrade-insecure-requests;
```

3. Check for hardcoded HTTP URLs in code:
```bash
grep -r "http://" web/src/
```

## Getting Help

### Information to Provide

When reporting issues, include:

1. **Environment:**
   - Browser and version
   - Operating system
   - Device (desktop/mobile)

2. **Error details:**
   - Full error message
   - Browser console logs
   - Network tab screenshots

3. **Steps to reproduce:**
   - What you did before the error
   - Expected behavior
   - Actual behavior

4. **Build information:**
   - Commit hash
   - Build timestamp
   - Deployment platform

### Debug Mode

Enable debug mode for more detailed logs:

```javascript
// In browser console
localStorage.setItem('debug', 'true');
location.reload();
```

### Browser DevTools

Essential debugging tools:

1. **Console**: View errors and logs
2. **Network**: Check resource loading
3. **Application**: Inspect IndexedDB and storage
4. **Performance**: Profile performance issues
5. **Memory**: Identify memory leaks

### Contact Support

- GitHub Issues: https://github.com/ArseniyKotov/Dwasm/issues
- Documentation: /web/docs/
- Email: support@example.com

## Common Solutions Quick Reference

| Issue | Quick Fix |
|-------|-----------|
| Build fails | `rm -rf node_modules && npm install` |
| Cache issues | `npm run build && rm -rf dist/.cache` |
| TypeScript errors | `rm -rf node_modules/.vite && npm run type-check` |
| Deploy fails | Check environment variables |
| WASM won't load | Verify MIME type and CORS headers |
| Slow performance | Check bundle size and enable compression |
| Storage full | Run `cleanupOldSaves()` |
| CORS errors | Add `Access-Control-Allow-Origin: *` header |
| CSP violations | Update CSP to allow required sources |
| Cache not clearing | Create CloudFront invalidation |
