import type { SaveFile, SaveFileMetadata, SaveSlot } from '@/types';
import {
  addSaveFile,
  getSaveFile,
  getSaveFilesByWADCombination,
  getSaveFileBySlot,
  updateSaveFile,
  deleteSaveFile,
} from './database';
import { createHash } from '@/utils/helpers';

const MAX_SAVE_SLOTS = 8;

export class SaveFileManager {
  private currentWADCombination: string | null = null;

  public setWADCombination(iwadId: string, pwadIds: string[]): void {
    this.currentWADCombination = this.generateWADHash(iwadId, pwadIds);
  }

  public getCurrentWADCombination(): string | null {
    return this.currentWADCombination;
  }

  private generateWADHash(iwadId: string, pwadIds: string[]): string {
    const combined = [iwadId, ...pwadIds.sort()].join('|');
    return createHash(combined);
  }

  public async getSaveSlots(): Promise<SaveSlot[]> {
    if (!this.currentWADCombination) {
      throw new Error('WAD combination not set');
    }

    const saves = await getSaveFilesByWADCombination(this.currentWADCombination);
    const slots: SaveSlot[] = [];

    for (let i = 0; i < MAX_SAVE_SLOTS; i++) {
      const saveFile = saves.find(s => s.slot === i);
      slots.push({
        slot: i,
        occupied: !!saveFile,
        saveFile,
      });
    }

    return slots;
  }

  public async getSaveFile(slot: number): Promise<SaveFile | null> {
    if (!this.currentWADCombination) {
      throw new Error('WAD combination not set');
    }

    if (slot < 0 || slot >= MAX_SAVE_SLOTS) {
      throw new Error(`Invalid save slot: ${slot}`);
    }

    const save = await getSaveFileBySlot(slot, this.currentWADCombination);
    return save || null;
  }

  public async createSaveFile(
    slot: number,
    name: string,
    data: ArrayBuffer,
    metadata: SaveFileMetadata,
    wadFiles: string[]
  ): Promise<SaveFile> {
    if (!this.currentWADCombination) {
      throw new Error('WAD combination not set');
    }

    if (slot < 0 || slot >= MAX_SAVE_SLOTS) {
      throw new Error(`Invalid save slot: ${slot}`);
    }

    // Check if slot is already occupied
    const existing = await getSaveFileBySlot(slot, this.currentWADCombination);
    if (existing) {
      throw new Error(`Save slot ${slot} is already occupied`);
    }

    const saveFile: SaveFile = {
      id: `save_${this.currentWADCombination}_${slot}_${Date.now()}`,
      slot,
      name,
      wadCombination: this.currentWADCombination,
      wadFiles,
      createdAt: new Date(),
      updatedAt: new Date(),
      data,
      metadata,
    };

    await addSaveFile(saveFile);
    return saveFile;
  }

  public async updateSaveFile(
    slot: number,
    data: ArrayBuffer,
    metadata: SaveFileMetadata
  ): Promise<SaveFile> {
    if (!this.currentWADCombination) {
      throw new Error('WAD combination not set');
    }

    const existing = await getSaveFileBySlot(slot, this.currentWADCombination);
    if (!existing) {
      throw new Error(`No save file in slot ${slot}`);
    }

    existing.data = data;
    existing.metadata = metadata;
    existing.updatedAt = new Date();

    await updateSaveFile(existing);
    return existing;
  }

  public async deleteSaveFile(slot: number): Promise<void> {
    if (!this.currentWADCombination) {
      throw new Error('WAD combination not set');
    }

    const existing = await getSaveFileBySlot(slot, this.currentWADCombination);
    if (!existing) {
      throw new Error(`No save file in slot ${slot}`);
    }

    await deleteSaveFile(existing.id);
  }

  public async exportSaveFile(slot: number): Promise<Blob> {
    const save = await this.getSaveFile(slot);
    if (!save) {
      throw new Error(`No save file in slot ${slot}`);
    }

    // Create a JSON export with metadata and binary data
    const exportData = {
      version: 1,
      slot: save.slot,
      name: save.name,
      wadFiles: save.wadFiles,
      createdAt: save.createdAt.toISOString(),
      updatedAt: save.updatedAt.toISOString(),
      metadata: save.metadata,
      data: Array.from(new Uint8Array(save.data)),
    };

    const json = JSON.stringify(exportData, null, 2);
    return new Blob([json], { type: 'application/json' });
  }

  public async importSaveFile(
    slot: number,
    file: File,
    wadFiles: string[]
  ): Promise<SaveFile> {
    if (!this.currentWADCombination) {
      throw new Error('WAD combination not set');
    }

    if (slot < 0 || slot >= MAX_SAVE_SLOTS) {
      throw new Error(`Invalid save slot: ${slot}`);
    }

    try {
      const text = await file.text();
      const importData = JSON.parse(text);

      if (!importData.version || importData.version !== 1) {
        throw new Error('Unsupported save file format');
      }

      // Convert array back to ArrayBuffer
      const data = new Uint8Array(importData.data).buffer;

      // Check if slot is occupied
      const existing = await getSaveFileBySlot(slot, this.currentWADCombination);
      if (existing) {
        // Update existing save
        existing.data = data;
        existing.metadata = importData.metadata;
        existing.updatedAt = new Date();
        await updateSaveFile(existing);
        return existing;
      } else {
        // Create new save
        const saveFile: SaveFile = {
          id: `save_${this.currentWADCombination}_${slot}_${Date.now()}`,
          slot,
          name: importData.name || `Imported Save ${slot}`,
          wadCombination: this.currentWADCombination,
          wadFiles,
          createdAt: new Date(importData.createdAt || Date.now()),
          updatedAt: new Date(),
          data,
          metadata: importData.metadata,
        };

        await addSaveFile(saveFile);
        return saveFile;
      }
    } catch (error) {
      throw new Error(`Failed to import save file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async copySaveFile(fromSlot: number, toSlot: number): Promise<SaveFile> {
    if (!this.currentWADCombination) {
      throw new Error('WAD combination not set');
    }

    if (fromSlot < 0 || fromSlot >= MAX_SAVE_SLOTS || toSlot < 0 || toSlot >= MAX_SAVE_SLOTS) {
      throw new Error('Invalid save slot');
    }

    const source = await getSaveFileBySlot(fromSlot, this.currentWADCombination);
    if (!source) {
      throw new Error(`No save file in source slot ${fromSlot}`);
    }

    const destination = await getSaveFileBySlot(toSlot, this.currentWADCombination);
    if (destination) {
      throw new Error(`Destination slot ${toSlot} is already occupied`);
    }

    const newSave: SaveFile = {
      id: `save_${this.currentWADCombination}_${toSlot}_${Date.now()}`,
      slot: toSlot,
      name: `${source.name} (Copy)`,
      wadCombination: this.currentWADCombination,
      wadFiles: source.wadFiles,
      createdAt: new Date(),
      updatedAt: new Date(),
      data: source.data.slice(0), // Clone the array buffer
      metadata: { ...source.metadata },
    };

    await addSaveFile(newSave);
    return newSave;
  }
}

// Singleton instance
let managerInstance: SaveFileManager | null = null;

export function getSaveFileManager(): SaveFileManager {
  if (!managerInstance) {
    managerInstance = new SaveFileManager();
  }
  return managerInstance;
}
