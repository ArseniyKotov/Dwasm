import type { WADHeader, WADLump, WADValidationResult } from '@/types';

// WAD file format constants
const WAD_HEADER_SIZE = 12;
const WAD_LUMP_ENTRY_SIZE = 16;
const MAX_WAD_SIZE = 100 * 1024 * 1024; // 100MB limit
const MIN_WAD_SIZE = 12; // Minimum header size

// Required lumps for a valid DOOM IWAD
const REQUIRED_IWAD_LUMPS = [
  'PLAYPAL', 'COLORMAP', 'ENDOOM', 'TEXTURE1',
  'PNAMES', 'GENMIDI', 'DMXGUS'
];

// Common lumps that should be present
const COMMON_LUMPS = [
  'THINGS', 'LINEDEFS', 'SIDEDEFS', 'VERTEXES', 'SEGS',
  'SSECTORS', 'NODES', 'SECTORS', 'REJECT', 'BLOCKMAP'
];

export function validateWADFile(buffer: ArrayBuffer): WADValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Check file size
  if (buffer.byteLength < MIN_WAD_SIZE) {
    errors.push(`File too small: ${buffer.byteLength} bytes (minimum ${MIN_WAD_SIZE} bytes)`);
    return {
      valid: false,
      errors,
      warnings,
      info: {
        type: null,
        numLumps: 0,
        fileSize: buffer.byteLength,
        hasRequiredLumps: false,
      },
    };
  }

  if (buffer.byteLength > MAX_WAD_SIZE) {
    errors.push(`File too large: ${buffer.byteLength} bytes (maximum ${MAX_WAD_SIZE} bytes)`);
    return {
      valid: false,
      errors,
      warnings,
      info: {
        type: null,
        numLumps: 0,
        fileSize: buffer.byteLength,
        hasRequiredLumps: false,
      },
    };
  }

  try {
    const header = parseWADHeader(buffer);
    const lumps = parseWADLumps(buffer, header);

    // Validate header
    const headerErrors = validateHeader(header, buffer.byteLength);
    errors.push(...headerErrors);

    // Validate lumps
    const { errors: lumpErrors, warnings: lumpWarnings } = validateLumps(lumps, buffer.byteLength);
    errors.push(...lumpErrors);
    warnings.push(...lumpWarnings);

    // Check for required lumps
    const hasRequiredLumps = checkRequiredLumps(lumps, header.type);
    if (!hasRequiredLumps && header.type === 'IWAD') {
      warnings.push('Missing some standard IWAD lumps - file may not be a complete IWAD');
    }

    // Check for suspicious patterns
    const suspiciousWarnings = checkSuspiciousPatterns(lumps, header);
    warnings.push(...suspiciousWarnings);

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      info: {
        type: header.type,
        numLumps: header.numLumps,
        fileSize: buffer.byteLength,
        hasRequiredLumps,
      },
    };
  } catch (error) {
    errors.push(`Parse error: ${error instanceof Error ? error.message : String(error)}`);
    return {
      valid: false,
      errors,
      warnings,
      info: {
        type: null,
        numLumps: 0,
        fileSize: buffer.byteLength,
        hasRequiredLumps: false,
      },
    };
  }
}

export function parseWADHeader(buffer: ArrayBuffer): WADHeader {
  const view = new DataView(buffer);
  
  // Read WAD type (IWAD or PWAD)
  const typeBytes = new Uint8Array(buffer, 0, 4);
  const type = new TextDecoder().decode(typeBytes);
  
  if (type !== 'IWAD' && type !== 'PWAD') {
    throw new Error(`Invalid WAD signature: ${type} (expected IWAD or PWAD)`);
  }

  // Read number of lumps (little-endian)
  const numLumps = view.getInt32(4, true);
  
  // Read directory offset (little-endian)
  const directoryOffset = view.getInt32(8, true);

  return {
    type: type as 'IWAD' | 'PWAD',
    numLumps,
    directoryOffset,
  };
}

export function parseWADLumps(buffer: ArrayBuffer, header: WADHeader): WADLump[] {
  const lumps: WADLump[] = [];
  const view = new DataView(buffer);

  for (let i = 0; i < header.numLumps; i++) {
    const entryOffset = header.directoryOffset + (i * WAD_LUMP_ENTRY_SIZE);
    
    if (entryOffset + WAD_LUMP_ENTRY_SIZE > buffer.byteLength) {
      throw new Error(`Lump entry ${i} extends beyond file boundary`);
    }

    // Read lump offset (little-endian)
    const offset = view.getInt32(entryOffset, true);
    
    // Read lump size (little-endian)
    const size = view.getInt32(entryOffset + 4, true);
    
    // Read lump name (8 bytes, ASCII, null-terminated or padded)
    const nameBytes = new Uint8Array(buffer, entryOffset + 8, 8);
    let name = '';
    for (let j = 0; j < 8; j++) {
      if (nameBytes[j] === 0) break;
      name += String.fromCharCode(nameBytes[j]);
    }

    lumps.push({ offset, size, name: name.toUpperCase() });
  }

  return lumps;
}

function validateHeader(header: WADHeader, fileSize: number): string[] {
  const errors: string[] = [];

  if (header.numLumps < 0) {
    errors.push(`Invalid number of lumps: ${header.numLumps}`);
  }

  if (header.directoryOffset < WAD_HEADER_SIZE) {
    errors.push(`Invalid directory offset: ${header.directoryOffset} (must be >= ${WAD_HEADER_SIZE})`);
  }

  if (header.directoryOffset >= fileSize) {
    errors.push(`Directory offset ${header.directoryOffset} is beyond file size ${fileSize}`);
  }

  const expectedDirSize = header.numLumps * WAD_LUMP_ENTRY_SIZE;
  if (header.directoryOffset + expectedDirSize > fileSize) {
    errors.push(`Directory extends beyond file: offset ${header.directoryOffset} + size ${expectedDirSize} > ${fileSize}`);
  }

  return errors;
}

function validateLumps(lumps: WADLump[], fileSize: number): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const lumpNames = new Set<string>();

  for (let i = 0; i < lumps.length; i++) {
    const lump = lumps[i];

    // Check lump boundaries
    if (lump.offset < 0) {
      errors.push(`Lump ${i} (${lump.name}): negative offset ${lump.offset}`);
    }

    if (lump.size < 0) {
      errors.push(`Lump ${i} (${lump.name}): negative size ${lump.size}`);
    }

    if (lump.offset + lump.size > fileSize) {
      errors.push(`Lump ${i} (${lump.name}): extends beyond file (offset ${lump.offset} + size ${lump.size} > ${fileSize})`);
    }

    // Check for duplicate names (warning only)
    if (lumpNames.has(lump.name) && lump.name !== '') {
      warnings.push(`Duplicate lump name: ${lump.name}`);
    }
    lumpNames.add(lump.name);

    // Check for invalid characters in name
    if (!/^[A-Z0-9_\-]*$/.test(lump.name)) {
      warnings.push(`Lump ${i} has unusual name: ${lump.name}`);
    }
  }

  return { errors, warnings };
}

function checkRequiredLumps(lumps: WADLump[], type: 'IWAD' | 'PWAD'): boolean {
  if (type !== 'IWAD') {
    return true; // PWADs don't require specific lumps
  }

  const lumpNames = new Set(lumps.map(l => l.name));
  const missingRequired = REQUIRED_IWAD_LUMPS.filter(name => !lumpNames.has(name));
  
  return missingRequired.length === 0;
}

function checkSuspiciousPatterns(lumps: WADLump[], header: WADHeader): string[] {
  const warnings: string[] = [];

  // Check for empty WAD
  if (lumps.length === 0) {
    warnings.push('WAD contains no lumps');
    return warnings;
  }

  // Check for unusually large lumps
  const largeLumps = lumps.filter(l => l.size > 10 * 1024 * 1024); // 10MB
  if (largeLumps.length > 0) {
    warnings.push(`Found ${largeLumps.length} unusually large lump(s)`);
  }

  // Check for many empty lumps
  const emptyLumps = lumps.filter(l => l.size === 0);
  if (emptyLumps.length > lumps.length * 0.5) {
    warnings.push(`High number of empty lumps: ${emptyLumps.length} of ${lumps.length}`);
  }

  // Check for map markers
  const mapMarkers = lumps.filter(l => 
    /^E\dM\d$/.test(l.name) || // ExMx format
    /^MAP\d{2}$/.test(l.name)   // MAPxx format
  );

  if (mapMarkers.length === 0 && header.type === 'IWAD') {
    warnings.push('No map markers found (ExMx or MAPxx)');
  }

  return warnings;
}

export function extractWADInfo(buffer: ArrayBuffer): {
  header: WADHeader;
  lumps: WADLump[];
  maps: string[];
  hasMusic: boolean;
  hasTextures: boolean;
} {
  const header = parseWADHeader(buffer);
  const lumps = parseWADLumps(buffer, header);
  
  const lumpNames = new Set(lumps.map(l => l.name));
  
  const maps = lumps
    .filter(l => /^E\dM\d$/.test(l.name) || /^MAP\d{2}$/.test(l.name))
    .map(l => l.name);

  const hasMusic = lumps.some(l => l.name.startsWith('D_'));
  const hasTextures = lumpNames.has('TEXTURE1') || lumpNames.has('TEXTURE2');

  return {
    header,
    lumps,
    maps,
    hasMusic,
    hasTextures,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
