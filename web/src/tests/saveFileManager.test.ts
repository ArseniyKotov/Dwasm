import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SaveFileManager, getSaveFileManager } from '@/services/saveFileManager';
import type { SaveFile, SaveFileMetadata } from '@/types';
import * as database from '@/services/database';

// Mock the database module
vi.mock('@/services/database', () => ({
  addSaveFile: vi.fn(),
  getSaveFile: vi.fn(),
  getSaveFilesByWADCombination: vi.fn(),
  getSaveFileBySlot: vi.fn(),
  updateSaveFile: vi.fn(),
  deleteSaveFile: vi.fn(),
}));

describe('SaveFileManager', () => {
  let manager: SaveFileManager;
  const testWADCombination = 'test-wad-combination';
  const testIWAD = 'doom2.wad';
  const testPWADs = ['plutonia.wad', 'custom.wad'];

  beforeEach(() => {
    manager = new SaveFileManager();
    vi.clearAllMocks();
  });

  describe('WAD Combination Management', () => {
    it('should generate and store WAD combination hash', () => {
      manager.setWADCombination(testIWAD, testPWADs);
      const combination = manager.getCurrentWADCombination();

      expect(combination).not.toBeNull();
      expect(typeof combination).toBe('string');
      expect(combination!.length).toBeGreaterThan(0);
    });

    it('should generate consistent hash for same WAD combination', () => {
      manager.setWADCombination(testIWAD, testPWADs);
      const hash1 = manager.getCurrentWADCombination();

      const manager2 = new SaveFileManager();
      manager2.setWADCombination(testIWAD, testPWADs);
      const hash2 = manager2.getCurrentWADCombination();

      expect(hash1).toBe(hash2);
    });

    it('should generate different hash for different IWAD', () => {
      manager.setWADCombination(testIWAD, testPWADs);
      const hash1 = manager.getCurrentWADCombination();

      const manager2 = new SaveFileManager();
      manager2.setWADCombination('doom.wad', testPWADs);
      const hash2 = manager2.getCurrentWADCombination();

      expect(hash1).not.toBe(hash2);
    });

    it('should generate different hash for different PWADs', () => {
      manager.setWADCombination(testIWAD, testPWADs);
      const hash1 = manager.getCurrentWADCombination();

      const manager2 = new SaveFileManager();
      manager2.setWADCombination(testIWAD, ['different.wad']);
      const hash2 = manager2.getCurrentWADCombination();

      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty PWAD array', () => {
      manager.setWADCombination(testIWAD, []);
      const combination = manager.getCurrentWADCombination();

      expect(combination).not.toBeNull();
    });

    it('should sort PWADs for consistent hashing', () => {
      const manager1 = new SaveFileManager();
      manager1.setWADCombination(testIWAD, ['a.wad', 'b.wad']);
      const hash1 = manager1.getCurrentWADCombination();

      const manager2 = new SaveFileManager();
      manager2.setWADCombination(testIWAD, ['b.wad', 'a.wad']);
      const hash2 = manager2.getCurrentWADCombination();

      expect(hash1).toBe(hash2);
    });
  });

  describe('getSaveSlots', () => {
    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if WAD combination not set', async () => {
      const newManager = new SaveFileManager();
      await expect(newManager.getSaveSlots()).rejects.toThrow('WAD combination not set');
    });

    it('should return 8 save slots', async () => {
      vi.mocked(database.getSaveFilesByWADCombination).mockResolvedValue([]);
      const slots = await manager.getSaveSlots();

      expect(slots).toHaveLength(8);
    });

    it('should mark occupied slots', async () => {
      const mockSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFilesByWADCombination).mockResolvedValue([mockSave]);

      const slots = await manager.getSaveSlots();

      expect(slots[0].occupied).toBe(true);
      expect(slots[0].saveFile).toEqual(mockSave);
      expect(slots[1].occupied).toBe(false);
    });

    it('should handle multiple occupied slots', async () => {
      const saves = [createMockSaveFile(0), createMockSaveFile(2), createMockSaveFile(5)];
      vi.mocked(database.getSaveFilesByWADCombination).mockResolvedValue(saves);

      const slots = await manager.getSaveSlots();

      expect(slots[0].occupied).toBe(true);
      expect(slots[1].occupied).toBe(false);
      expect(slots[2].occupied).toBe(true);
      expect(slots[5].occupied).toBe(true);
    });
  });

  describe('getSaveFile', () => {
    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if WAD combination not set', async () => {
      const newManager = new SaveFileManager();
      await expect(newManager.getSaveFile(0)).rejects.toThrow('WAD combination not set');
    });

    it('should throw error for invalid slot number (negative)', async () => {
      await expect(manager.getSaveFile(-1)).rejects.toThrow('Invalid save slot');
    });

    it('should throw error for invalid slot number (>= 8)', async () => {
      await expect(manager.getSaveFile(8)).rejects.toThrow('Invalid save slot');
    });

    it('should return save file if exists', async () => {
      const mockSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(mockSave);

      const result = await manager.getSaveFile(0);

      expect(result).toEqual(mockSave);
      expect(database.getSaveFileBySlot).toHaveBeenCalledWith(
        0,
        manager.getCurrentWADCombination()
      );
    });

    it('should return null if save file does not exist', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);

      const result = await manager.getSaveFile(0);

      expect(result).toBeNull();
    });
  });

  describe('createSaveFile', () => {
    const testMetadata: SaveFileMetadata = {
      mapName: 'E1M1',
      episodeNum: 1,
      mapNum: 1,
      skillLevel: 3,
      playTime: 600,
      kills: 50,
      items: 25,
      secrets: 5,
    };

    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if WAD combination not set', async () => {
      const newManager = new SaveFileManager();
      await expect(
        newManager.createSaveFile(0, 'Test Save', new ArrayBuffer(100), testMetadata, [])
      ).rejects.toThrow('WAD combination not set');
    });

    it('should throw error for invalid slot number', async () => {
      await expect(
        manager.createSaveFile(-1, 'Test', new ArrayBuffer(100), testMetadata, [])
      ).rejects.toThrow('Invalid save slot');

      await expect(
        manager.createSaveFile(8, 'Test', new ArrayBuffer(100), testMetadata, [])
      ).rejects.toThrow('Invalid save slot');
    });

    it('should throw error if slot is already occupied', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(createMockSaveFile(0));

      await expect(
        manager.createSaveFile(0, 'Test', new ArrayBuffer(100), testMetadata, [])
      ).rejects.toThrow('Save slot 0 is already occupied');
    });

    it('should create save file successfully', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);
      vi.mocked(database.addSaveFile).mockResolvedValue(undefined);

      const data = new ArrayBuffer(100);
      const wadFiles = ['doom2.wad'];
      const result = await manager.createSaveFile(0, 'My Save', data, testMetadata, wadFiles);

      expect(result.slot).toBe(0);
      expect(result.name).toBe('My Save');
      expect(result.data).toBe(data);
      expect(result.metadata).toEqual(testMetadata);
      expect(result.wadFiles).toEqual(wadFiles);
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(database.addSaveFile).toHaveBeenCalledWith(result);
    });

    it('should generate unique ID for save file', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);
      vi.mocked(database.addSaveFile).mockResolvedValue(undefined);

      const result1 = await manager.createSaveFile(
        0,
        'Save 1',
        new ArrayBuffer(100),
        testMetadata,
        []
      );

      // Wait a bit to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));

      const result2 = await manager.createSaveFile(
        1,
        'Save 2',
        new ArrayBuffer(100),
        testMetadata,
        []
      );

      expect(result1.id).not.toBe(result2.id);
    });
  });

  describe('updateSaveFile', () => {
    const testMetadata: SaveFileMetadata = {
      mapName: 'E1M2',
      episodeNum: 1,
      mapNum: 2,
      skillLevel: 3,
      playTime: 1200,
      kills: 100,
      items: 50,
      secrets: 10,
    };

    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if WAD combination not set', async () => {
      const newManager = new SaveFileManager();
      await expect(
        newManager.updateSaveFile(0, new ArrayBuffer(100), testMetadata)
      ).rejects.toThrow('WAD combination not set');
    });

    it('should throw error if save file does not exist', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);

      await expect(
        manager.updateSaveFile(0, new ArrayBuffer(100), testMetadata)
      ).rejects.toThrow('No save file in slot 0');
    });

    it('should update save file successfully', async () => {
      const existingSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(existingSave);
      vi.mocked(database.updateSaveFile).mockResolvedValue(undefined);

      const newData = new ArrayBuffer(200);
      const result = await manager.updateSaveFile(0, newData, testMetadata);

      expect(result.data).toBe(newData);
      expect(result.metadata).toEqual(testMetadata);
      expect(result.updatedAt.getTime()).toBeGreaterThan(existingSave.updatedAt.getTime());
      expect(database.updateSaveFile).toHaveBeenCalledWith(result);
    });

    it('should preserve original creation date', async () => {
      const existingSave = createMockSaveFile(0);
      const originalCreatedAt = existingSave.createdAt;
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(existingSave);
      vi.mocked(database.updateSaveFile).mockResolvedValue(undefined);

      const result = await manager.updateSaveFile(0, new ArrayBuffer(100), testMetadata);

      expect(result.createdAt).toEqual(originalCreatedAt);
    });
  });

  describe('deleteSaveFile', () => {
    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if WAD combination not set', async () => {
      const newManager = new SaveFileManager();
      await expect(newManager.deleteSaveFile(0)).rejects.toThrow('WAD combination not set');
    });

    it('should throw error if save file does not exist', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);

      await expect(manager.deleteSaveFile(0)).rejects.toThrow('No save file in slot 0');
    });

    it('should delete save file successfully', async () => {
      const existingSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(existingSave);
      vi.mocked(database.deleteSaveFile).mockResolvedValue(undefined);

      await manager.deleteSaveFile(0);

      expect(database.deleteSaveFile).toHaveBeenCalledWith(existingSave.id);
    });
  });

  describe('exportSaveFile', () => {
    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if save file does not exist', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);

      await expect(manager.exportSaveFile(0)).rejects.toThrow('No save file in slot 0');
    });

    it('should export save file as JSON blob', async () => {
      const mockSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(mockSave);

      const blob = await manager.exportSaveFile(0);

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('application/json');

      const text = await blob.text();
      const parsed = JSON.parse(text);

      expect(parsed.version).toBe(1);
      expect(parsed.slot).toBe(0);
      expect(parsed.name).toBe(mockSave.name);
      expect(parsed.wadFiles).toEqual(mockSave.wadFiles);
      expect(Array.isArray(parsed.data)).toBe(true);
    });
  });

  describe('importSaveFile', () => {
    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if WAD combination not set', async () => {
      const newManager = new SaveFileManager();
      const file = createMockImportFile();
      await expect(newManager.importSaveFile(0, file, [])).rejects.toThrow(
        'WAD combination not set'
      );
    });

    it('should throw error for invalid slot', async () => {
      const file = createMockImportFile();
      await expect(manager.importSaveFile(-1, file, [])).rejects.toThrow('Invalid save slot');
      await expect(manager.importSaveFile(8, file, [])).rejects.toThrow('Invalid save slot');
    });

    it('should import save file to empty slot', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);
      vi.mocked(database.addSaveFile).mockResolvedValue(undefined);

      const file = createMockImportFile();
      const result = await manager.importSaveFile(0, file, ['doom2.wad']);

      expect(result.slot).toBe(0);
      expect(result.name).toBe('Imported Save');
      expect(database.addSaveFile).toHaveBeenCalled();
    });

    it('should update existing save file in occupied slot', async () => {
      const existingSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(existingSave);
      vi.mocked(database.updateSaveFile).mockResolvedValue(undefined);

      const file = createMockImportFile();
      const result = await manager.importSaveFile(0, file, ['doom2.wad']);

      expect(result.id).toBe(existingSave.id);
      expect(database.updateSaveFile).toHaveBeenCalled();
    });

    it('should reject invalid file format', async () => {
      const file = new File(['invalid json'], 'save.json', { type: 'application/json' });

      await expect(manager.importSaveFile(0, file, [])).rejects.toThrow(
        'Failed to import save file'
      );
    });

    it('should reject unsupported version', async () => {
      const invalidData = JSON.stringify({ version: 2, data: [] });
      const file = new File([invalidData], 'save.json', { type: 'application/json' });

      await expect(manager.importSaveFile(0, file, [])).rejects.toThrow(
        'Unsupported save file format'
      );
    });
  });

  describe('copySaveFile', () => {
    beforeEach(() => {
      manager.setWADCombination(testIWAD, testPWADs);
    });

    it('should throw error if WAD combination not set', async () => {
      const newManager = new SaveFileManager();
      await expect(newManager.copySaveFile(0, 1)).rejects.toThrow('WAD combination not set');
    });

    it('should throw error for invalid slot numbers', async () => {
      await expect(manager.copySaveFile(-1, 0)).rejects.toThrow('Invalid save slot');
      await expect(manager.copySaveFile(0, 8)).rejects.toThrow('Invalid save slot');
    });

    it('should throw error if source slot is empty', async () => {
      vi.mocked(database.getSaveFileBySlot).mockResolvedValue(undefined);

      await expect(manager.copySaveFile(0, 1)).rejects.toThrow('No save file in source slot 0');
    });

    it('should throw error if destination slot is occupied', async () => {
      const sourceSave = createMockSaveFile(0);
      const destSave = createMockSaveFile(1);
      vi.mocked(database.getSaveFileBySlot)
        .mockResolvedValueOnce(sourceSave)
        .mockResolvedValueOnce(destSave);

      await expect(manager.copySaveFile(0, 1)).rejects.toThrow(
        'Destination slot 1 is already occupied'
      );
    });

    it('should copy save file successfully', async () => {
      const sourceSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFileBySlot)
        .mockResolvedValueOnce(sourceSave)
        .mockResolvedValueOnce(undefined);
      vi.mocked(database.addSaveFile).mockResolvedValue(undefined);

      const result = await manager.copySaveFile(0, 1);

      expect(result.slot).toBe(1);
      expect(result.name).toBe(`${sourceSave.name} (Copy)`);
      expect(result.id).not.toBe(sourceSave.id);
      expect(result.metadata).toEqual(sourceSave.metadata);
      expect(database.addSaveFile).toHaveBeenCalledWith(result);
    });

    it('should clone data buffer', async () => {
      const sourceSave = createMockSaveFile(0);
      vi.mocked(database.getSaveFileBySlot)
        .mockResolvedValueOnce(sourceSave)
        .mockResolvedValueOnce(undefined);
      vi.mocked(database.addSaveFile).mockResolvedValue(undefined);

      const result = await manager.copySaveFile(0, 1);

      // Should be different buffer instances
      expect(result.data).not.toBe(sourceSave.data);
    });
  });

  describe('getSaveFileManager', () => {
    it('should return singleton instance', () => {
      const instance1 = getSaveFileManager();
      const instance2 = getSaveFileManager();

      expect(instance1).toBe(instance2);
    });
  });
});

// Helper functions

function createMockSaveFile(slot: number): SaveFile {
  return {
    id: `save_test_${slot}_${Date.now()}`,
    slot,
    name: `Test Save ${slot}`,
    wadCombination: 'test-combination',
    wadFiles: ['doom2.wad'],
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
    data: new ArrayBuffer(1000),
    metadata: {
      mapName: 'E1M1',
      episodeNum: 1,
      mapNum: 1,
      skillLevel: 3,
      playTime: 600,
      kills: 50,
      items: 25,
      secrets: 5,
    },
  };
}

function createMockImportFile(): File {
  const exportData = {
    version: 1,
    slot: 0,
    name: 'Imported Save',
    wadFiles: ['doom2.wad'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    metadata: {
      mapName: 'E1M1',
      episodeNum: 1,
      mapNum: 1,
      skillLevel: 3,
      playTime: 600,
      kills: 50,
      items: 25,
      secrets: 5,
    },
    data: Array.from(new Uint8Array(100)),
  };

  const json = JSON.stringify(exportData);
  return new File([json], 'save.json', { type: 'application/json' });
}
