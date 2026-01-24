import { describe, it, expect, beforeEach } from 'vitest';
import {
  validateWADFile,
  parseWADHeader,
  parseWADLumps,
  extractWADInfo,
  formatFileSize,
} from '@/utils/wadValidator';
import type { WADHeader } from '@/types';

describe('WAD Validator', () => {
  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });
  });

  describe('parseWADHeader', () => {
    it('should parse a valid IWAD header', () => {
      const buffer = createWADBuffer('IWAD', 10, 100);
      const header = parseWADHeader(buffer);

      expect(header.type).toBe('IWAD');
      expect(header.numLumps).toBe(10);
      expect(header.directoryOffset).toBe(100);
    });

    it('should parse a valid PWAD header', () => {
      const buffer = createWADBuffer('PWAD', 5, 200);
      const header = parseWADHeader(buffer);

      expect(header.type).toBe('PWAD');
      expect(header.numLumps).toBe(5);
      expect(header.directoryOffset).toBe(200);
    });

    it('should throw error for invalid signature', () => {
      const buffer = createWADBuffer('JUNK', 10, 100);
      expect(() => parseWADHeader(buffer)).toThrow('Invalid WAD signature');
    });

    it('should throw error for empty buffer', () => {
      const buffer = new ArrayBuffer(0);
      expect(() => parseWADHeader(buffer)).toThrow();
    });
  });

  describe('parseWADLumps', () => {
    it('should parse lump directory correctly', () => {
      const buffer = createCompleteWADFile();
      const header = parseWADHeader(buffer);
      const lumps = parseWADLumps(buffer, header);

      expect(lumps).toHaveLength(2);
      expect(lumps[0].name).toBe('PLAYPAL');
      expect(lumps[0].offset).toBe(12);
      expect(lumps[0].size).toBe(768);
      expect(lumps[1].name).toBe('COLORMAP');
      expect(lumps[1].offset).toBe(780);
      expect(lumps[1].size).toBe(8192);
    });

    it('should throw error if directory extends beyond file', () => {
      const buffer = createWADBuffer('IWAD', 100, 50); // Invalid: too many lumps
      const header = parseWADHeader(buffer);
      
      expect(() => parseWADLumps(buffer, header)).toThrow();
    });

    it('should handle empty lump names', () => {
      const buffer = createWADWithEmptyLump();
      const header = parseWADHeader(buffer);
      const lumps = parseWADLumps(buffer, header);

      expect(lumps).toHaveLength(1);
      expect(lumps[0].name).toBe('');
    });

    it('should convert lump names to uppercase', () => {
      const buffer = createWADWithLowerCaseLump();
      const header = parseWADHeader(buffer);
      const lumps = parseWADLumps(buffer, header);

      expect(lumps[0].name).toBe('PLAYPAL'); // Should be uppercase
    });
  });

  describe('validateWADFile', () => {
    it('should validate a correct IWAD file', () => {
      const buffer = createCompleteIWADFile();
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.info.type).toBe('IWAD');
      expect(result.info.hasRequiredLumps).toBe(true);
    });

    it('should validate a correct PWAD file', () => {
      const buffer = createCompletePWADFile();
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.info.type).toBe('PWAD');
    });

    it('should reject file that is too small', () => {
      const buffer = new ArrayBuffer(8); // Less than 12 bytes
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('too small');
    });

    it('should reject file that is too large', () => {
      const buffer = new ArrayBuffer(101 * 1024 * 1024); // Over 100MB
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('too large');
    });

    it('should detect invalid header', () => {
      const buffer = createWADBuffer('JUNK', 10, 100);
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect negative lump count', () => {
      const buffer = createWADBuffer('IWAD', -1, 100);
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Invalid number of lumps'))).toBe(true);
    });

    it('should detect invalid directory offset', () => {
      const buffer = createWADBuffer('IWAD', 10, 5); // Offset < 12
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Invalid directory offset'))).toBe(true);
    });

    it('should detect directory beyond file size', () => {
      const buffer = createWADBuffer('IWAD', 10, 10000); // Offset beyond file
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect lumps extending beyond file', () => {
      const buffer = createWADWithInvalidLump();
      const result = validateWADFile(buffer);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('extends beyond file'))).toBe(true);
    });

    it('should warn about duplicate lump names', () => {
      const buffer = createWADWithDuplicateLumps();
      const result = validateWADFile(buffer);

      expect(result.warnings.some(w => w.includes('Duplicate lump name'))).toBe(true);
    });

    it('should warn about missing IWAD lumps', () => {
      const buffer = createIncompleteIWADFile();
      const result = validateWADFile(buffer);

      expect(result.warnings.some(w => w.includes('Missing some standard IWAD lumps'))).toBe(true);
    });

    it('should warn about empty WAD', () => {
      const buffer = createEmptyWAD();
      const result = validateWADFile(buffer);

      expect(result.warnings.some(w => w.includes('contains no lumps'))).toBe(true);
    });

    it('should warn about unusually large lumps', () => {
      const buffer = createWADWithLargeLump();
      const result = validateWADFile(buffer);

      expect(result.warnings.some(w => w.includes('unusually large lump'))).toBe(true);
    });

    it('should warn about no map markers in IWAD', () => {
      const buffer = createIWADWithoutMaps();
      const result = validateWADFile(buffer);

      expect(result.warnings.some(w => w.includes('No map markers found'))).toBe(true);
    });
  });

  describe('extractWADInfo', () => {
    it('should extract complete WAD information', () => {
      const buffer = createCompleteIWADFile();
      const info = extractWADInfo(buffer);

      expect(info.header.type).toBe('IWAD');
      expect(info.lumps.length).toBeGreaterThan(0);
      expect(info.hasMusic).toBe(true);
      expect(info.hasTextures).toBe(true);
    });

    it('should detect map markers (ExMx format)', () => {
      const buffer = createWADWithE1M1();
      const info = extractWADInfo(buffer);

      expect(info.maps).toContain('E1M1');
      expect(info.maps.length).toBeGreaterThan(0);
    });

    it('should detect map markers (MAPxx format)', () => {
      const buffer = createWADWithMAP01();
      const info = extractWADInfo(buffer);

      expect(info.maps).toContain('MAP01');
    });

    it('should detect music lumps', () => {
      const buffer = createWADWithMusic();
      const info = extractWADInfo(buffer);

      expect(info.hasMusic).toBe(true);
    });

    it('should detect texture lumps', () => {
      const buffer = createWADWithTextures();
      const info = extractWADInfo(buffer);

      expect(info.hasTextures).toBe(true);
    });

    it('should handle WAD without music', () => {
      const buffer = createWADWithoutMusic();
      const info = extractWADInfo(buffer);

      expect(info.hasMusic).toBe(false);
    });

    it('should handle WAD without textures', () => {
      const buffer = createWADWithoutTextures();
      const info = extractWADInfo(buffer);

      expect(info.hasTextures).toBe(false);
    });
  });
});

// Helper functions to create test WAD files

function createWADBuffer(type: string, numLumps: number, directoryOffset: number): ArrayBuffer {
  const buffer = new ArrayBuffer(Math.max(12, directoryOffset + numLumps * 16));
  const view = new DataView(buffer);
  
  // Write WAD type
  const encoder = new TextEncoder();
  const typeBytes = encoder.encode(type);
  const uint8View = new Uint8Array(buffer);
  uint8View.set(typeBytes.slice(0, 4), 0);
  
  // Write numLumps (little-endian)
  view.setInt32(4, numLumps, true);
  
  // Write directoryOffset (little-endian)
  view.setInt32(8, directoryOffset, true);
  
  return buffer;
}

function createCompleteWADFile(): ArrayBuffer {
  // Create a simple WAD with 2 lumps
  const headerSize = 12;
  const lump1Size = 768; // PLAYPAL size
  const lump2Size = 8192; // COLORMAP size
  const lump1Offset = headerSize;
  const lump2Offset = lump1Offset + lump1Size;
  const directoryOffset = lump2Offset + lump2Size;
  
  const buffer = new ArrayBuffer(directoryOffset + 32); // 2 lump entries
  const view = new DataView(buffer);
  const uint8 = new Uint8Array(buffer);
  
  // Header
  uint8.set(new TextEncoder().encode('IWAD'), 0);
  view.setInt32(4, 2, true); // 2 lumps
  view.setInt32(8, directoryOffset, true);
  
  // Lump 1 entry (PLAYPAL)
  view.setInt32(directoryOffset, lump1Offset, true);
  view.setInt32(directoryOffset + 4, lump1Size, true);
  uint8.set(new TextEncoder().encode('PLAYPAL'), directoryOffset + 8);
  
  // Lump 2 entry (COLORMAP)
  view.setInt32(directoryOffset + 16, lump2Offset, true);
  view.setInt32(directoryOffset + 20, lump2Size, true);
  uint8.set(new TextEncoder().encode('COLORMAP'), directoryOffset + 24);
  
  return buffer;
}

function createCompleteIWADFile(): ArrayBuffer {
  const requiredLumps = ['PLAYPAL', 'COLORMAP', 'ENDOOM', 'TEXTURE1', 'PNAMES', 'GENMIDI', 'DMXGUS', 'D_E1M1', 'E1M1'];
  return createWADWithLumps('IWAD', requiredLumps);
}

function createCompletePWADFile(): ArrayBuffer {
  const lumps = ['MAP01', 'THINGS', 'LINEDEFS'];
  return createWADWithLumps('PWAD', lumps);
}

function createIncompleteIWADFile(): ArrayBuffer {
  const lumps = ['PLAYPAL', 'COLORMAP']; // Missing other required lumps
  return createWADWithLumps('IWAD', lumps);
}

function createEmptyWAD(): ArrayBuffer {
  return createWADWithLumps('PWAD', []);
}

function createWADWithInvalidLump(): ArrayBuffer {
  const buffer = createWADBuffer('IWAD', 1, 12);
  const view = new DataView(buffer);
  
  // Create lump entry with offset beyond file size
  view.setInt32(12, 10000, true); // Invalid offset
  view.setInt32(16, 1000, true); // Size
  const uint8 = new Uint8Array(buffer);
  uint8.set(new TextEncoder().encode('BADLUMP'), 20);
  
  return buffer;
}

function createWADWithDuplicateLumps(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['PLAYPAL', 'PLAYPAL']);
}

function createWADWithLargeLump(): ArrayBuffer {
  const headerSize = 12;
  const lumpSize = 11 * 1024 * 1024; // 11MB - unusually large
  const directoryOffset = headerSize + lumpSize;
  
  const buffer = new ArrayBuffer(directoryOffset + 16);
  const view = new DataView(buffer);
  const uint8 = new Uint8Array(buffer);
  
  uint8.set(new TextEncoder().encode('PWAD'), 0);
  view.setInt32(4, 1, true);
  view.setInt32(8, directoryOffset, true);
  
  view.setInt32(directoryOffset, headerSize, true);
  view.setInt32(directoryOffset + 4, lumpSize, true);
  uint8.set(new TextEncoder().encode('BIGLUMP'), directoryOffset + 8);
  
  return buffer;
}

function createIWADWithoutMaps(): ArrayBuffer {
  const lumps = ['PLAYPAL', 'COLORMAP', 'ENDOOM', 'TEXTURE1', 'PNAMES', 'GENMIDI', 'DMXGUS'];
  return createWADWithLumps('IWAD', lumps);
}

function createWADWithE1M1(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['E1M1', 'THINGS', 'LINEDEFS']);
}

function createWADWithMAP01(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['MAP01', 'THINGS', 'LINEDEFS']);
}

function createWADWithMusic(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['D_E1M1', 'D_INTER']);
}

function createWADWithTextures(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['TEXTURE1', 'PNAMES']);
}

function createWADWithoutMusic(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['MAP01', 'THINGS']);
}

function createWADWithoutTextures(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['MAP01', 'THINGS']);
}

function createWADWithEmptyLump(): ArrayBuffer {
  return createWADWithLumps('PWAD', ['']);
}

function createWADWithLowerCaseLump(): ArrayBuffer {
  const buffer = createWADBuffer('PWAD', 1, 12);
  const view = new DataView(buffer);
  const uint8 = new Uint8Array(buffer);
  
  view.setInt32(12, 12, true);
  view.setInt32(16, 100, true);
  uint8.set(new TextEncoder().encode('playpal'), 20); // lowercase
  
  return buffer;
}

function createWADWithLumps(type: 'IWAD' | 'PWAD', lumpNames: string[]): ArrayBuffer {
  const headerSize = 12;
  const lumpDataSize = 100; // Each lump is 100 bytes of data
  const totalDataSize = lumpNames.length * lumpDataSize;
  const directoryOffset = headerSize + totalDataSize;
  const directorySize = lumpNames.length * 16;
  
  const buffer = new ArrayBuffer(directoryOffset + directorySize);
  const view = new DataView(buffer);
  const uint8 = new Uint8Array(buffer);
  
  // Write header
  uint8.set(new TextEncoder().encode(type), 0);
  view.setInt32(4, lumpNames.length, true);
  view.setInt32(8, directoryOffset, true);
  
  // Write lump entries
  lumpNames.forEach((name, index) => {
    const offset = headerSize + index * lumpDataSize;
    const entryOffset = directoryOffset + index * 16;
    
    view.setInt32(entryOffset, offset, true);
    view.setInt32(entryOffset + 4, lumpDataSize, true);
    uint8.set(new TextEncoder().encode(name.padEnd(8, '\0')), entryOffset + 8);
  });
  
  return buffer;
}
