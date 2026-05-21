// ─────────────────────────────────────────────
// Core domain types — Legend of Hiroshi
// ─────────────────────────────────────────────

export type LevelId =
  | 'village'
  | 'cherry-road'
  | 'stone-river'
  | 'foggy-cliffs'
  | 'dark-forest'
  | 'whisper-ruins'
  | 'lava-path'
  | 'dragon-cave';

export type WorldId = 1 | 2 | 3 | 4;

export type AbilityId = 'wind-dash' | 'kiki-invoke' | 'maternal-shield';

export type KikiSkillId = 'illuminate' | 'activate-switch' | 'distract-hazard' | 'reveal-path';

export type EmotionState = 'calm' | 'fearful' | 'determined' | 'exhausted';

export type HiroshiState =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'use-ability'
  | 'hurt'
  | 'dead';

export type KikiState =
  | 'dormant'
  | 'idle-follow'
  | 'invoked'
  | 'executing-skill'
  | 'returning';

export type GameState =
  | 'boot'
  | 'main-menu'
  | 'loadout'
  | 'playing'
  | 'paused'
  | 'cinematic'
  | 'game-over'
  | 'level-complete';

// ─────────────────────────────────────────────
// Scene data contracts
// ─────────────────────────────────────────────

export interface SceneInitData {
  levelId: LevelId;
  equippedAbilities: [AbilityId?, AbilityId?];
  checkpointIndex?: number;
}

export interface LevelCompleteData {
  levelId: LevelId;
  rewardAbility: AbilityId | null;
  collectedGems: number;
  timeElapsed: number;
}

export interface LoadoutSelection {
  available: AbilityId[];
  selected: [AbilityId?, AbilityId?];
  nextLevelId: LevelId;
}

export interface CinematicManifest {
  id: string;
  clips: CinematicClip[];
  nextScene: string;
  nextSceneData?: SceneInitData;
}

export interface CinematicClip {
  backgroundKey: string;
  dialogLines: string[];
  durationMs: number;
}

// ─────────────────────────────────────────────
// Gameplay types
// ─────────────────────────────────────────────

export interface EmotionModifiers {
  speedMultiplier: number;
  jumpMultiplier: number;
  abilityBlocked: boolean;
}

export interface Checkpoint {
  index: number;
  x: number;
  y: number;
  reached: boolean;
}

export interface PlatformConfig {
  tilemapKey: string;
  tilesetName: string;
  collisionLayer: string;
  hazardLayer?: string;
}

export interface LevelProgress {
  completed: boolean;
  checkpointIndex: number;
  collectedGems: number;
  bestTimeMs: number;
}

export interface SavedProgress {
  userId: string;
  levels: Partial<Record<LevelId, LevelProgress>>;
  unlockedAbilities: AbilityId[];
  loadouts: Partial<Record<LevelId, [AbilityId?, AbilityId?]>>;
}
