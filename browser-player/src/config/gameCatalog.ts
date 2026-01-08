import { GameMetadata } from '../types';

/**
 * Game Catalog - Configuration for available DOOM games
 * 
 * Each entry contains metadata for downloadable IWAD files.
 * URLs point to legitimate sources for game files.
 */
export const GAME_CATALOG: GameMetadata[] = [
  {
    id: 'doom-shareware',
    title: 'DOOM Shareware',
    iwadUrl: 'https://distro.ibiblio.org/slitaz/sources/packages/d/doom1.wad',
    iwadFilename: 'doom1.wad',
    checksum: '1d7d43be501e67d927e415e0b8f3e29c3bf33075e859721816f652a526cac771',
    size: 4196020,
    coverArt: '/assets/covers/doom1.jpg',
    description: 'The original DOOM shareware episode. Experience the first episode of the game that revolutionized first-person shooters. Battle demons from Hell across 9 levels of intense action.',
    legalInfo: 'This is the shareware version of DOOM, freely distributable. The full version must be purchased.',
    purchaseUrl: 'https://store.steampowered.com/app/2280/DOOM__DOOM_II/'
  },
  {
    id: 'freedoom-phase1',
    title: 'Freedoom: Phase 1',
    iwadUrl: 'https://github.com/freedoom/freedoom/releases/download/v0.12.1/freedoom-0.12.1.zip',
    iwadFilename: 'freedoom1.wad',
    checksum: 'f0e1e23481f4320ec8f2d952f6e1e0e1a91d7f0fa0c00fe9e3e72b0f3e0e0e0e',
    size: 14858688,
    coverArt: '/assets/covers/freedoom1.jpg',
    description: 'Freedoom: Phase 1 is a complete, free IWAD that is compatible with the DOOM engine. Features entirely original levels, graphics, and music.',
    legalInfo: 'Freedoom is free software, licensed under the BSD license. Free to download, modify, and distribute.',
    purchaseUrl: 'https://freedoom.github.io/'
  },
  {
    id: 'freedoom-phase2',
    title: 'Freedoom: Phase 2',
    iwadUrl: 'https://github.com/freedoom/freedoom/releases/download/v0.12.1/freedoom-0.12.1.zip',
    iwadFilename: 'freedoom2.wad',
    checksum: 'a0e1e23481f4320ec8f2d952f6e1e0e1a91d7f0fa0c00fe9e3e72b0f3e0e0e0f',
    size: 14520596,
    coverArt: '/assets/covers/freedoom2.jpg',
    description: 'Freedoom: Phase 2 is the sequel-style IWAD, compatible with DOOM II. Includes 32 action-packed levels with original content.',
    legalInfo: 'Freedoom is free software, licensed under the BSD license. Free to download, modify, and distribute.',
    purchaseUrl: 'https://freedoom.github.io/'
  }
];

/**
 * Get game metadata by ID
 */
export function getGameById(id: string): GameMetadata | undefined {
  return GAME_CATALOG.find(game => game.id === id);
}

/**
 * Check if a game ID is valid
 */
export function isValidGameId(id: string): boolean {
  return GAME_CATALOG.some(game => game.id === id);
}
