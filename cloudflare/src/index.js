/**
 * Cloudflare Workers Script for Dwasm
 * Handles caching, security headers, and content delivery optimization
 */

// Security headers for all responses
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload'
};

// Content Security Policy
const CSP = "default-src 'self'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";

// Cache configuration
const CACHE_CONFIG = {
  '.wasm': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.wasm.gz': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.wasm.br': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.js': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.js.gz': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.js.br': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.data': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.data.gz': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.data.br': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.css': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.png': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.jpg': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.ico': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.svg': { cacheTTL: 31536000, browserTTL: 31536000 },
  '.html': { cacheTTL: 0, browserTTL: 0 }
};

// MIME types
const MIME_TYPES = {
  '.wasm': 'application/wasm',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wad': 'application/octet-stream',
  '.data': 'application/octet-stream'
};

/**
 * Get file extension from URL
 */
function getFileExtension(url) {
  const pathname = new URL(url).pathname;
  
  // Check for double extensions (e.g., .wasm.gz)
  if (pathname.endsWith('.wasm.gz')) return '.wasm.gz';
  if (pathname.endsWith('.wasm.br')) return '.wasm.br';
  if (pathname.endsWith('.js.gz')) return '.js.gz';
  if (pathname.endsWith('.js.br')) return '.js.br';
  if (pathname.endsWith('.data.gz')) return '.data.gz';
  if (pathname.endsWith('.data.br')) return '.data.br';
  
  // Single extension
  const match = pathname.match(/\.[^.]+$/);
  return match ? match[0] : '';
}

/**
 * Get cache configuration for file type
 */
function getCacheConfig(ext) {
  return CACHE_CONFIG[ext] || { cacheTTL: 3600, browserTTL: 3600 };
}

/**
 * Get MIME type for file extension
 */
function getMimeType(ext) {
  // Remove compression extension
  const baseExt = ext.replace(/\.(gz|br)$/, '');
  return MIME_TYPES[baseExt] || 'application/octet-stream';
}

/**
 * Add security headers to response
 */
function addSecurityHeaders(response, isHTML = false) {
  const headers = new Headers(response.headers);
  
  // Add all security headers
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    headers.set(key, value);
  });
  
  // Add CSP for HTML pages
  if (isHTML) {
    headers.set('Content-Security-Policy', CSP);
  }
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

/**
 * Main request handler
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const ext = getFileExtension(request.url);
    const cacheConfig = getCacheConfig(ext);
    
    // Create cache key
    const cacheKey = new Request(url.toString(), request);
    const cache = caches.default;
    
    // Check cache first
    let response = await cache.match(cacheKey);
    
    if (!response) {
      // Fetch from origin
      response = await fetch(request);
      
      // Don't cache error responses
      if (response.status !== 200) {
        return addSecurityHeaders(response, ext === '.html');
      }
      
      // Clone response for caching
      response = new Response(response.body, response);
      
      // Set cache headers
      const headers = new Headers(response.headers);
      
      // Set Content-Type
      const mimeType = getMimeType(ext);
      headers.set('Content-Type', mimeType);
      
      // Set encoding for compressed files
      if (ext.endsWith('.gz')) {
        headers.set('Content-Encoding', 'gzip');
      } else if (ext.endsWith('.br')) {
        headers.set('Content-Encoding', 'br');
      }
      
      // Set cache control
      if (cacheConfig.browserTTL === 0) {
        headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
      } else {
        headers.set('Cache-Control', `public, max-age=${cacheConfig.browserTTL}, immutable`);
      }
      
      // Enable CORS for WebAssembly files
      if (ext.startsWith('.wasm')) {
        headers.set('Access-Control-Allow-Origin', '*');
        headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
        headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      }
      
      response = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
      
      // Cache the response
      if (cacheConfig.cacheTTL > 0) {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }
    }
    
    // Add security headers
    return addSecurityHeaders(response, ext === '.html');
  }
};
