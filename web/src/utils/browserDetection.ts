import type { BrowserFeatures, BrowserCompatibility } from '@/types';

export function detectBrowserFeatures(): BrowserFeatures {
  return {
    webAssembly: typeof WebAssembly !== 'undefined',
    indexedDB: typeof indexedDB !== 'undefined',
    webGL: detectWebGL(),
    webAudio: typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined',
    fullscreen: detectFullscreenAPI(),
    pointerLock: detectPointerLock(),
    gamepad: typeof navigator.getGamepads !== 'undefined',
    localStorage: detectLocalStorage(),
  };
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch (e) {
    return false;
  }
}

function detectFullscreenAPI(): boolean {
  const elem = document.documentElement as any;
  return !!(
    elem.requestFullscreen ||
    elem.mozRequestFullScreen ||
    elem.webkitRequestFullscreen ||
    elem.msRequestFullscreen
  );
}

function detectPointerLock(): boolean {
  const elem = document.documentElement as any;
  return !!(
    elem.requestPointerLock ||
    elem.mozRequestPointerLock ||
    elem.webkitRequestPointerLock
  );
}

function detectLocalStorage(): boolean {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

export function getBrowserInfo(): { name: string; version: string } {
  const ua = navigator.userAgent;
  let name = 'Unknown';
  let version = 'Unknown';

  // Detect browser
  if (ua.indexOf('Firefox') > -1) {
    name = 'Firefox';
    const match = ua.match(/Firefox\/(\d+)/);
    if (match) version = match[1];
  } else if (ua.indexOf('Edg') > -1) {
    name = 'Edge';
    const match = ua.match(/Edg\/(\d+)/);
    if (match) version = match[1];
  } else if (ua.indexOf('Chrome') > -1) {
    name = 'Chrome';
    const match = ua.match(/Chrome\/(\d+)/);
    if (match) version = match[1];
  } else if (ua.indexOf('Safari') > -1 && ua.indexOf('Chrome') === -1) {
    name = 'Safari';
    const match = ua.match(/Version\/(\d+)/);
    if (match) version = match[1];
  } else if (ua.indexOf('MSIE') > -1 || ua.indexOf('Trident') > -1) {
    name = 'Internet Explorer';
    const match = ua.match(/(?:MSIE |rv:)(\d+)/);
    if (match) version = match[1];
  }

  return { name, version };
}

export function checkBrowserCompatibility(): BrowserCompatibility {
  const features = detectBrowserFeatures();
  const { name, version } = getBrowserInfo();
  const warnings: string[] = [];

  // Check critical features
  if (!features.webAssembly) {
    warnings.push('WebAssembly is not supported - this is required for Dwasm to run');
  }

  if (!features.indexedDB) {
    warnings.push('IndexedDB is not supported - save files and WAD storage will not work');
  }

  if (!features.webGL) {
    warnings.push('WebGL is not supported - only software rendering will be available');
  }

  if (!features.webAudio) {
    warnings.push('Web Audio API is not supported - audio may not work correctly');
  }

  // Check recommended features
  if (!features.fullscreen) {
    warnings.push('Fullscreen API is not supported - fullscreen mode will not be available');
  }

  if (!features.pointerLock) {
    warnings.push('Pointer Lock API is not supported - mouse control may be limited');
  }

  if (!features.gamepad) {
    warnings.push('Gamepad API is not supported - gamepad support will not be available');
  }

  if (!features.localStorage) {
    warnings.push('Local Storage is not available - some settings may not persist');
  }

  // Browser-specific warnings
  if (name === 'Internet Explorer') {
    warnings.push('Internet Explorer is not supported - please use a modern browser');
  }

  if (name === 'Safari' && parseInt(version) < 15) {
    warnings.push('Safari versions below 15 may have compatibility issues');
  }

  // Determine if browser is supported
  const supported = features.webAssembly && features.indexedDB;

  return {
    supported,
    features,
    warnings,
    browserName: name,
    browserVersion: version,
  };
}

export function getUnsupportedFeatureMessage(features: BrowserFeatures): string {
  const missing: string[] = [];

  if (!features.webAssembly) missing.push('WebAssembly');
  if (!features.indexedDB) missing.push('IndexedDB');
  if (!features.webGL) missing.push('WebGL');
  if (!features.webAudio) missing.push('Web Audio');

  if (missing.length === 0) {
    return '';
  }

  return `Your browser is missing support for: ${missing.join(', ')}. Please use a modern browser like Chrome, Firefox, Edge, or Safari.`;
}
