// User-friendly error messages and guidance
export interface ErrorGuidance {
  title: string;
  message: string;
  suggestions: string[];
  severity: 'error' | 'warning' | 'info';
  helpUrl?: string;
}

export function getWADValidationGuidance(error: string): ErrorGuidance {
  // File size errors
  if (error.includes('too small')) {
    return {
      title: 'Invalid WAD File',
      message: 'The file you uploaded is too small to be a valid WAD file.',
      suggestions: [
        'Make sure you selected the correct file',
        'The file might be corrupted - try re-downloading it',
        'Minimum size for a WAD file is 12 bytes (header only)',
      ],
      severity: 'error',
    };
  }

  if (error.includes('too large')) {
    const maxSize = '100 MB';
    return {
      title: 'File Too Large',
      message: `The file exceeds the maximum allowed size of ${maxSize}.`,
      suggestions: [
        'Try uploading a smaller WAD file',
        'Consider using a PWAD instead of a large mod compilation',
        'Some modern mods may be too large for web playback',
      ],
      severity: 'error',
    };
  }

  // Signature errors
  if (error.includes('Invalid WAD signature')) {
    return {
      title: 'Not a Valid WAD File',
      message: 'The file does not have a valid IWAD or PWAD signature.',
      suggestions: [
        'Make sure this is a DOOM WAD file (not a ZIP, RAR, or other archive)',
        'If the file is compressed, extract it first',
        'The file might be corrupted - try re-downloading it',
        'Valid WAD files start with "IWAD" or "PWAD" magic bytes',
      ],
      severity: 'error',
      helpUrl: '#/help/file-formats',
    };
  }

  // Directory errors
  if (error.includes('Directory offset') || error.includes('directory offset')) {
    return {
      title: 'Corrupted WAD Structure',
      message: 'The WAD file\'s internal directory structure is invalid.',
      suggestions: [
        'The file may be corrupted - try re-downloading it',
        'If you created this WAD, check your WAD editor for errors',
        'Try opening the WAD in a WAD editor like SLADE to verify its structure',
      ],
      severity: 'error',
    };
  }

  // Lump errors
  if (error.includes('Lump') && error.includes('extends beyond file')) {
    return {
      title: 'Corrupted Lump Data',
      message: 'One or more lumps in the WAD point to data beyond the file\'s end.',
      suggestions: [
        'The file is corrupted or truncated',
        'Try re-downloading the file',
        'If this is a custom WAD, rebuild it with your WAD editor',
      ],
      severity: 'error',
    };
  }

  if (error.includes('Invalid number of lumps')) {
    return {
      title: 'Invalid Lump Count',
      message: 'The WAD header specifies an invalid number of lumps.',
      suggestions: [
        'The file might be corrupted',
        'Try re-downloading or re-creating the WAD',
      ],
      severity: 'error',
    };
  }

  // Parse errors
  if (error.includes('Parse error')) {
    return {
      title: 'Cannot Read WAD File',
      message: 'An error occurred while reading the WAD file structure.',
      suggestions: [
        'The file might be corrupted or in an unsupported format',
        'Try re-downloading the file',
        'Make sure this is a standard DOOM WAD file',
      ],
      severity: 'error',
    };
  }

  // Generic error
  return {
    title: 'WAD Validation Error',
    message: error,
    suggestions: [
      'Check that this is a valid DOOM WAD file',
      'Try re-downloading the file',
      'Visit the help section for more information about WAD files',
    ],
    severity: 'error',
    helpUrl: '#/help/troubleshooting',
  };
}

export function getWADValidationWarningGuidance(warning: string): ErrorGuidance {
  // Missing lumps
  if (warning.includes('Missing some standard IWAD lumps')) {
    return {
      title: 'Incomplete IWAD',
      message: 'This IWAD is missing some standard lumps.',
      suggestions: [
        'The game might still work, but could have missing resources',
        'Consider using a complete IWAD like DOOM.WAD or DOOM2.WAD',
        'Check the Freedoom project for free complete IWADs',
      ],
      severity: 'warning',
      helpUrl: '#/help/legal-wads',
    };
  }

  // Duplicate lumps
  if (warning.includes('Duplicate lump name')) {
    return {
      title: 'Duplicate Resources',
      message: 'This WAD contains duplicate lump names.',
      suggestions: [
        'This is usually not a problem - the engine will use the last occurrence',
        'If you\'re creating a WAD, consider removing duplicates for clarity',
      ],
      severity: 'warning',
    };
  }

  // Large lumps
  if (warning.includes('unusually large lump')) {
    return {
      title: 'Large Resource Detected',
      message: 'This WAD contains one or more very large lumps.',
      suggestions: [
        'This might be a high-quality mod with large assets',
        'Loading might take longer than usual',
        'Make sure you have sufficient browser storage quota',
      ],
      severity: 'info',
    };
  }

  // Empty lumps
  if (warning.includes('empty lumps')) {
    return {
      title: 'Many Empty Lumps',
      message: 'This WAD has an unusual number of empty (0-byte) lumps.',
      suggestions: [
        'This might be intentional for placeholder lumps',
        'The WAD should still work normally',
      ],
      severity: 'info',
    };
  }

  // No map markers
  if (warning.includes('No map markers found')) {
    return {
      title: 'No Maps Detected',
      message: 'This IWAD doesn\'t seem to contain any maps.',
      suggestions: [
        'This might be a resource-only WAD',
        'You\'ll need a separate IWAD or PWAD with maps to play',
        'Some WADs only contain graphics, sounds, or music',
      ],
      severity: 'warning',
    };
  }

  // Unusual characters
  if (warning.includes('unusual name')) {
    return {
      title: 'Non-Standard Lump Names',
      message: 'Some lumps have unusual characters in their names.',
      suggestions: [
        'This is usually not a problem',
        'Standard lump names should only contain A-Z, 0-9, underscore, and dash',
      ],
      severity: 'info',
    };
  }

  // Generic warning
  return {
    title: 'WAD Validation Warning',
    message: warning,
    suggestions: [
      'The WAD might still work, but could have minor issues',
      'Check the warning details for more information',
    ],
    severity: 'warning',
  };
}

export function getEngineErrorGuidance(error: string): ErrorGuidance {
  // Timeout errors
  if (error.includes('timeout')) {
    return {
      title: 'Engine Loading Timeout',
      message: 'The game engine took too long to load.',
      suggestions: [
        'Check your internet connection',
        'Try refreshing the page',
        'Your device might be too slow to run the engine',
        'Close other browser tabs to free up memory',
      ],
      severity: 'error',
    };
  }

  // Script loading errors
  if (error.includes('Failed to load engine script')) {
    return {
      title: 'Engine Files Not Found',
      message: 'Could not load the game engine files.',
      suggestions: [
        'Check your internet connection',
        'The server might be temporarily unavailable',
        'Try clearing your browser cache and reloading',
      ],
      severity: 'error',
    };
  }

  // FileSystem errors
  if (error.includes('filesystem not available')) {
    return {
      title: 'Virtual Filesystem Error',
      message: 'The game\'s virtual filesystem is not initialized.',
      suggestions: [
        'Try reloading the page',
        'Make sure WebAssembly is supported in your browser',
        'Update your browser to the latest version',
      ],
      severity: 'error',
    };
  }

  // Generic engine error
  return {
    title: 'Engine Error',
    message: error,
    suggestions: [
      'Try reloading the page',
      'Check the browser console for more details',
      'Make sure your browser supports WebAssembly',
    ],
    severity: 'error',
  };
}

export function getStorageErrorGuidance(error: string): ErrorGuidance {
  if (error.includes('quota') || error.includes('storage')) {
    return {
      title: 'Storage Quota Exceeded',
      message: 'Your browser has run out of storage space.',
      suggestions: [
        'Delete some old WAD files or save games',
        'Clear browser data for other websites',
        'Use the storage management tool to see what\'s using space',
        'Some browsers limit storage to 50MB per website',
      ],
      severity: 'error',
      helpUrl: '#/help/storage',
    };
  }

  if (error.includes('IndexedDB')) {
    return {
      title: 'Database Error',
      message: 'Could not access the browser\'s database.',
      suggestions: [
        'Make sure IndexedDB is enabled in your browser',
        'Try using a different browser',
        'Check if you\'re in private/incognito mode (some features may be limited)',
        'Clear your browser\'s IndexedDB data and try again',
      ],
      severity: 'error',
    };
  }

  return {
    title: 'Storage Error',
    message: error,
    suggestions: [
      'Try freeing up browser storage space',
      'Check your browser settings',
    ],
    severity: 'error',
  };
}

export function getBrowserCompatibilityGuidance(feature: string): ErrorGuidance {
  const featureGuidance: Record<string, ErrorGuidance> = {
    webAssembly: {
      title: 'WebAssembly Not Supported',
      message: 'Your browser does not support WebAssembly, which is required to run Dwasm.',
      suggestions: [
        'Update your browser to the latest version',
        'Use a modern browser like Chrome 90+, Firefox 88+, Edge 90+, or Safari 15+',
        'WebAssembly has been supported since 2017 - your browser may be very outdated',
      ],
      severity: 'error',
      helpUrl: '#/help/requirements',
    },
    indexedDB: {
      title: 'IndexedDB Not Supported',
      message: 'Your browser does not support IndexedDB, which is needed for storing WAD files and saves.',
      suggestions: [
        'Update your browser to the latest version',
        'Check if you\'re in private/incognito mode (storage may be limited)',
        'Try a different browser',
      ],
      severity: 'error',
    },
    webGL: {
      title: 'WebGL Not Available',
      message: 'WebGL is not available - only software rendering will be used.',
      suggestions: [
        'Update your graphics drivers',
        'Enable hardware acceleration in your browser settings',
        'The game will still work but performance may be reduced',
      ],
      severity: 'warning',
    },
    webAudio: {
      title: 'Web Audio API Not Supported',
      message: 'Your browser does not support the Web Audio API.',
      suggestions: [
        'Audio may not work correctly',
        'Update your browser to the latest version',
        'Try a different browser',
      ],
      severity: 'warning',
    },
    fullscreen: {
      title: 'Fullscreen Not Supported',
      message: 'The Fullscreen API is not available.',
      suggestions: [
        'You can still play in windowed mode',
        'Try pressing F11 for browser fullscreen',
        'Update your browser for better support',
      ],
      severity: 'info',
    },
    pointerLock: {
      title: 'Pointer Lock Not Supported',
      message: 'Pointer Lock is not available - mouse control may be limited.',
      suggestions: [
        'Keyboard and gamepad controls will still work',
        'Update your browser for better mouse support',
        'Consider using a gamepad for better control',
      ],
      severity: 'warning',
    },
    gamepad: {
      title: 'Gamepad API Not Supported',
      message: 'Your browser does not support the Gamepad API.',
      suggestions: [
        'Keyboard and mouse controls will still work',
        'Update your browser to use gamepads',
      ],
      severity: 'info',
    },
  };

  return featureGuidance[feature] || {
    title: `${feature} Not Supported`,
    message: `Your browser does not support ${feature}.`,
    suggestions: ['Update your browser', 'Try a different browser'],
    severity: 'warning',
  };
}
