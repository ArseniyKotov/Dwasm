import type { GamePreset, SkillLevel } from '@/types';

export const SKILL_LEVELS: SkillLevel[] = [
  { level: 1, name: "I'm Too Young To Die", description: "Very easy - for beginners" },
  { level: 2, name: "Hey, Not Too Rough", description: "Easy - less monsters and damage" },
  { level: 3, name: "Hurt Me Plenty", description: "Normal - balanced gameplay" },
  { level: 4, name: "Ultra-Violence", description: "Hard - more monsters and damage" },
  { level: 5, name: "Nightmare!", description: "Very hard - respawning monsters" },
];

export const GAME_PRESETS: GamePreset[] = [
  {
    id: 'doom1-shareware',
    name: 'DOOM (Shareware)',
    description: 'Original DOOM shareware version - Episode 1 only',
    iwadRequired: ['doom1.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
  {
    id: 'doom1-registered',
    name: 'The Ultimate DOOM',
    description: 'The complete DOOM with all 4 episodes',
    iwadRequired: ['doom.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
  {
    id: 'doom2',
    name: 'DOOM II: Hell on Earth',
    description: 'DOOM II with continuous level progression',
    iwadRequired: ['doom2.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
  {
    id: 'tnt',
    name: 'Final DOOM: TNT Evilution',
    description: 'TNT: Evilution - 32 new levels',
    iwadRequired: ['tnt.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
  {
    id: 'plutonia',
    name: 'Final DOOM: The Plutonia Experiment',
    description: 'The Plutonia Experiment - 32 challenging levels',
    iwadRequired: ['plutonia.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
  {
    id: 'freedoom1',
    name: 'Freedoom: Phase 1',
    description: 'Free DOOM-compatible IWAD - Episode-based gameplay',
    iwadRequired: ['freedoom1.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
  {
    id: 'freedoom2',
    name: 'Freedoom: Phase 2',
    description: 'Free DOOM II-compatible IWAD - Continuous levels',
    iwadRequired: ['freedoom2.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
  {
    id: 'heretic',
    name: 'Heretic',
    description: 'Heretic: Shadow of the Serpent Riders',
    iwadRequired: ['heretic.wad'],
    defaultArgs: [],
    skillLevels: [
      { level: 1, name: "Thou Needeth a Wet-Nurse", description: "Very easy" },
      { level: 2, name: "Yellowbellies-R-Us", description: "Easy" },
      { level: 3, name: "Bringest Them Oneth", description: "Normal" },
      { level: 4, name: "Thou Art a Smite-Meister", description: "Hard" },
      { level: 5, name: "Black Plague Possesses Thee", description: "Very hard" },
    ],
  },
  {
    id: 'hexen',
    name: 'Hexen: Beyond Heretic',
    description: 'Hexen with hub-based level structure',
    iwadRequired: ['hexen.wad'],
    defaultArgs: [],
    skillLevels: [
      { level: 1, name: "Training", description: "Very easy" },
      { level: 2, name: "Squire", description: "Easy" },
      { level: 3, name: "Knight", description: "Normal" },
      { level: 4, name: "Warrior", description: "Hard" },
      { level: 5, name: "Titan", description: "Very hard" },
    ],
  },
  {
    id: 'chex',
    name: 'Chex Quest',
    description: 'Family-friendly DOOM total conversion',
    iwadRequired: ['chex.wad'],
    defaultArgs: [],
    skillLevels: SKILL_LEVELS,
  },
];

export function getPresetById(id: string): GamePreset | undefined {
  return GAME_PRESETS.find(preset => preset.id === id);
}

export function findPresetForWAD(wadName: string): GamePreset | undefined {
  const normalizedName = wadName.toLowerCase();
  return GAME_PRESETS.find(preset => 
    preset.iwadRequired.some(required => 
      normalizedName.includes(required.replace('.wad', ''))
    )
  );
}

export function buildCommandLineArgs(
  skillLevel: number,
  warpEpisode?: number,
  warpMap?: number,
  fastMonsters?: boolean,
  noMonsters?: boolean,
  respawnMonsters?: boolean,
  turboSpeed?: number
): string[] {
  const args: string[] = [];

  // Skill level
  args.push('-skill', skillLevel.toString());

  // Warp to specific level
  if (warpMap !== undefined) {
    if (warpEpisode !== undefined) {
      // Episode and map (ExMx format)
      args.push('-warp', warpEpisode.toString(), warpMap.toString());
    } else {
      // Map only (MAPxx format)
      args.push('-warp', warpMap.toString());
    }
  }

  // Fast monsters
  if (fastMonsters) {
    args.push('-fast');
  }

  // No monsters
  if (noMonsters) {
    args.push('-nomonsters');
  }

  // Respawn monsters
  if (respawnMonsters) {
    args.push('-respawn');
  }

  // Turbo speed
  if (turboSpeed !== undefined && turboSpeed !== 100) {
    args.push('-turbo', turboSpeed.toString());
  }

  return args;
}

export function parseCommandLineArgs(args: string[]): {
  skillLevel?: number;
  warpEpisode?: number;
  warpMap?: number;
  fastMonsters: boolean;
  noMonsters: boolean;
  respawnMonsters: boolean;
  turboSpeed?: number;
} {
  const result: ReturnType<typeof parseCommandLineArgs> = {
    fastMonsters: false,
    noMonsters: false,
    respawnMonsters: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i].toLowerCase();

    switch (arg) {
      case '-skill':
        if (i + 1 < args.length) {
          result.skillLevel = parseInt(args[++i]);
        }
        break;

      case '-warp':
        if (i + 2 < args.length && !isNaN(parseInt(args[i + 2]))) {
          // Episode and map
          result.warpEpisode = parseInt(args[++i]);
          result.warpMap = parseInt(args[++i]);
        } else if (i + 1 < args.length) {
          // Map only
          result.warpMap = parseInt(args[++i]);
        }
        break;

      case '-fast':
        result.fastMonsters = true;
        break;

      case '-nomonsters':
        result.noMonsters = true;
        break;

      case '-respawn':
        result.respawnMonsters = true;
        break;

      case '-turbo':
        if (i + 1 < args.length) {
          result.turboSpeed = parseInt(args[++i]);
        }
        break;
    }
  }

  return result;
}

export function validateWarpParameters(
  episode: number | undefined,
  map: number,
  isEpisodic: boolean
): { valid: boolean; error?: string } {
  if (isEpisodic) {
    // ExMx format (DOOM 1, Heretic, etc.)
    if (episode === undefined) {
      return { valid: false, error: 'Episode is required for episode-based games' };
    }
    if (episode < 1 || episode > 4) {
      return { valid: false, error: 'Episode must be between 1 and 4' };
    }
    if (map < 1 || map > 9) {
      return { valid: false, error: 'Map must be between 1 and 9' };
    }
  } else {
    // MAPxx format (DOOM 2, etc.)
    if (map < 1 || map > 32) {
      return { valid: false, error: 'Map must be between 1 and 32' };
    }
  }

  return { valid: true };
}
