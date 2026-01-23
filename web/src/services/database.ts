import { openDB, DBSchema as IDBSchema, IDBPDatabase } from 'idb';
import type { WADFile, SaveFile } from '@/types';

interface DwasmDBSchema extends IDBSchema {
  wads: {
    key: string;
    value: WADFile;
    indexes: { 'by-type': string; 'by-date': Date };
  };
  saves: {
    key: string;
    value: SaveFile;
    indexes: { 'by-wad-combination': string; 'by-slot': number; 'by-date': Date };
  };
  config: {
    key: string;
    value: any;
  };
}

const DB_NAME = 'dwasm-platform';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<DwasmDBSchema> | null = null;

export async function initDB(): Promise<IDBPDatabase<DwasmDBSchema>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<DwasmDBSchema>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion, transaction) {
      // Create WADs object store
      if (!db.objectStoreNames.contains('wads')) {
        const wadStore = db.createObjectStore('wads', { keyPath: 'id' });
        wadStore.createIndex('by-type', 'type');
        wadStore.createIndex('by-date', 'uploadedAt');
      }

      // Create saves object store
      if (!db.objectStoreNames.contains('saves')) {
        const saveStore = db.createObjectStore('saves', { keyPath: 'id' });
        saveStore.createIndex('by-wad-combination', 'wadCombination');
        saveStore.createIndex('by-slot', 'slot');
        saveStore.createIndex('by-date', 'updatedAt');
      }

      // Create config object store
      if (!db.objectStoreNames.contains('config')) {
        db.createObjectStore('config');
      }
    },
  });

  return dbInstance;
}

export async function getDB(): Promise<IDBPDatabase<DwasmDBSchema>> {
  if (!dbInstance) {
    return await initDB();
  }
  return dbInstance;
}

// WAD CRUD Operations
export async function addWAD(wad: WADFile): Promise<void> {
  const db = await getDB();
  await db.add('wads', wad);
}

export async function getWAD(id: string): Promise<WADFile | undefined> {
  const db = await getDB();
  return await db.get('wads', id);
}

export async function getAllWADs(): Promise<WADFile[]> {
  const db = await getDB();
  return await db.getAll('wads');
}

export async function getWADsByType(type: 'IWAD' | 'PWAD'): Promise<WADFile[]> {
  const db = await getDB();
  return await db.getAllFromIndex('wads', 'by-type', type);
}

export async function updateWAD(wad: WADFile): Promise<void> {
  const db = await getDB();
  await db.put('wads', wad);
}

export async function deleteWAD(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('wads', id);
}

// Save File CRUD Operations
export async function addSaveFile(save: SaveFile): Promise<void> {
  const db = await getDB();
  await db.add('saves', save);
}

export async function getSaveFile(id: string): Promise<SaveFile | undefined> {
  const db = await getDB();
  return await db.get('saves', id);
}

export async function getAllSaveFiles(): Promise<SaveFile[]> {
  const db = await getDB();
  return await db.getAll('saves');
}

export async function getSaveFilesByWADCombination(wadCombination: string): Promise<SaveFile[]> {
  const db = await getDB();
  return await db.getAllFromIndex('saves', 'by-wad-combination', wadCombination);
}

export async function getSaveFileBySlot(slot: number, wadCombination: string): Promise<SaveFile | undefined> {
  const db = await getDB();
  const saves = await getSaveFilesByWADCombination(wadCombination);
  return saves.find(s => s.slot === slot);
}

export async function updateSaveFile(save: SaveFile): Promise<void> {
  const db = await getDB();
  save.updatedAt = new Date();
  await db.put('saves', save);
}

export async function deleteSaveFile(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('saves', id);
}

export async function deleteSaveFilesByWADCombination(wadCombination: string): Promise<void> {
  const db = await getDB();
  const saves = await getSaveFilesByWADCombination(wadCombination);
  const tx = db.transaction('saves', 'readwrite');
  await Promise.all([
    ...saves.map(save => tx.store.delete(save.id)),
    tx.done,
  ]);
}

// Config Operations
export async function setConfig(key: string, value: any): Promise<void> {
  const db = await getDB();
  await db.put('config', value, key);
}

export async function getConfig<T = any>(key: string): Promise<T | undefined> {
  const db = await getDB();
  return await db.get('config', key);
}

export async function deleteConfig(key: string): Promise<void> {
  const db = await getDB();
  await db.delete('config', key);
}

// Database management
export async function clearDatabase(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['wads', 'saves', 'config'], 'readwrite');
  await Promise.all([
    tx.objectStore('wads').clear(),
    tx.objectStore('saves').clear(),
    tx.objectStore('config').clear(),
    tx.done,
  ]);
}

export async function getDatabaseStats(): Promise<{
  wadCount: number;
  saveCount: number;
  totalSize: number;
}> {
  const db = await getDB();
  const [wads, saves] = await Promise.all([
    db.getAll('wads'),
    db.getAll('saves'),
  ]);

  const totalSize = 
    wads.reduce((sum, wad) => sum + wad.size, 0) +
    saves.reduce((sum, save) => sum + save.data.byteLength, 0);

  return {
    wadCount: wads.length,
    saveCount: saves.length,
    totalSize,
  };
}
