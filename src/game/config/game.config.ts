import type Phaser from 'phaser';
import type { LevelId, WorldId, AbilityId } from '@gtypes/game.types';

// ─────────────────────────────────────────────
// Phaser game config
// ─────────────────────────────────────────────

export const TARGET_FPS = 60 as const;

export const GAME_CONFIG = {
  width: 1280,
  height: 720,
  backgroundColor: '#1a1a2e',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 800 },
      debug: import.meta.env.DEV,
    },
  },
} as const satisfies Partial<Phaser.Types.Core.GameConfig>;

// ─────────────────────────────────────────────
// Level config — data-driven, no logic here
// ─────────────────────────────────────────────

export interface LevelConfig {
  id: LevelId;
  world: WorldId;
  displayName: string;
  sceneClass: string;
  requiredAbilities: AbilityId[];
  rewardAbility: AbilityId | null;
  checkpoints: number;
  hasKiki: boolean;
  hasLoadoutScreen: boolean;
}

export const LEVELS_CONFIG: Record<LevelId, LevelConfig> = {
  'village': {
    id: 'village',
    world: 1,
    displayName: 'El Pueblo',
    sceneClass: 'VillageScene',
    requiredAbilities: [],
    rewardAbility: null,
    checkpoints: 2,
    hasKiki: false,
    hasLoadoutScreen: false,
  },
  'cherry-road': {
    id: 'cherry-road',
    world: 1,
    displayName: 'El Camino de los Cerezos',
    sceneClass: 'CherryRoadScene',
    requiredAbilities: [],
    rewardAbility: 'wind-dash',
    checkpoints: 2,
    hasKiki: false,
    hasLoadoutScreen: false,
  },
  'stone-river': {
    id: 'stone-river',
    world: 2,
    displayName: 'El Río de Piedra',
    sceneClass: 'StoneRiverScene',
    requiredAbilities: ['wind-dash'],
    rewardAbility: null,
    checkpoints: 3,
    hasKiki: false,
    hasLoadoutScreen: true,
  },
  'foggy-cliffs': {
    id: 'foggy-cliffs',
    world: 2,
    displayName: 'Los Acantilados Neblinosos',
    sceneClass: 'FoggyCliffScene',
    requiredAbilities: [],
    rewardAbility: 'kiki-invoke',
    checkpoints: 3,
    hasKiki: false,
    hasLoadoutScreen: true,
  },
  'dark-forest': {
    id: 'dark-forest',
    world: 3,
    displayName: 'El Bosque Oscuro',
    sceneClass: 'DarkForestScene',
    requiredAbilities: ['kiki-invoke'],
    rewardAbility: null,
    checkpoints: 3,
    hasKiki: true,
    hasLoadoutScreen: true,
  },
  'whisper-ruins': {
    id: 'whisper-ruins',
    world: 3,
    displayName: 'Las Ruinas de los Susurros',
    sceneClass: 'WhisperRuinsScene',
    requiredAbilities: [],
    rewardAbility: 'maternal-shield',
    checkpoints: 3,
    hasKiki: true,
    hasLoadoutScreen: true,
  },
  'lava-path': {
    id: 'lava-path',
    world: 4,
    displayName: 'El Sendero de Lava Fría',
    sceneClass: 'LavaPathScene',
    requiredAbilities: [],
    rewardAbility: null,
    checkpoints: 4,
    hasKiki: true,
    hasLoadoutScreen: true,
  },
  'dragon-cave': {
    id: 'dragon-cave',
    world: 4,
    displayName: 'La Cueva del Dragón',
    sceneClass: 'DragonCaveScene',
    requiredAbilities: [],
    rewardAbility: null,
    checkpoints: 2,
    hasKiki: true,
    hasLoadoutScreen: true,
  },
};

export const LEVEL_ORDER: LevelId[] = [
  'village',
  'cherry-road',
  'stone-river',
  'foggy-cliffs',
  'dark-forest',
  'whisper-ruins',
  'lava-path',
  'dragon-cave',
];
