import type { LevelId } from '@gtypes/game.types';

// ─────────────────────────────────────────────
// Centralized asset key map.
// ALL asset keys used in scenes come from here.
// Never hardcode asset keys inline in scenes.
// ─────────────────────────────────────────────

export const ASSET_KEYS = {
  // Spritesheets
  HIROSHI_SHEET: 'hiroshi',
  KIKI_SHEET: 'kiki',

  // UI
  HUD: {
    BTN_LEFT: 'hud-btn-left',
    BTN_RIGHT: 'hud-btn-right',
    BTN_JUMP: 'hud-btn-jump',
    BTN_ABILITY_0: 'hud-btn-ability-0',
    BTN_ABILITY_1: 'hud-btn-ability-1',
    BTN_KIKI: 'hud-btn-kiki',
    BTN_PAUSE: 'hud-btn-pause',
    KIKI_ENERGY_BAR: 'icon-kiki-energy',
  },

  // Ability icons
  ABILITY_ICONS: {
    'wind-dash': 'icon-ability-wind-dash',
    'kiki-invoke': 'icon-ability-kiki-invoke',
    'maternal-shield': 'icon-ability-maternal-shield',
  } as const,

  // Backgrounds — per level, per parallax layer (1=farthest, 4=closest)
  BG: (levelId: LevelId, layer: 1 | 2 | 3 | 4): string =>
    `${levelId}-bg-layer-${layer}`,

  // Tilemaps
  TILEMAP: (levelId: LevelId): string => levelId,
  TILESET: (levelId: LevelId): string => `${levelId}-tileset`,

  // Audio
  AUDIO: {
    MUSIC: {
      MENU: 'music-menu',
      VILLAGE: 'music-village',
      CHERRY_ROAD: 'music-cherry-road',
      STONE_RIVER: 'music-stone-river',
      FOGGY_CLIFFS: 'music-foggy-cliffs',
      DARK_FOREST: 'music-dark-forest',
      WHISPER_RUINS: 'music-whisper-ruins',
      LAVA_PATH: 'music-lava-path',
      DRAGON_CAVE: 'music-dragon-cave',
      REENCUENTRO: 'music-reencuentro',
      CINEMATIC: 'music-cinematic',
    },
    SFX: {
      HIROSHI_JUMP: 'sfx-hiroshi-jump',
      HIROSHI_LAND: 'sfx-hiroshi-land',
      HIROSHI_HURT: 'sfx-hiroshi-hurt',
      HIROSHI_DIE: 'sfx-hiroshi-die',
      HIROSHI_FOOTSTEP: 'sfx-hiroshi-footstep',
      WIND_DASH: 'sfx-wind-dash',
      SHIELD_ACTIVATE: 'sfx-shield-activate',
      SHIELD_EXPIRE: 'sfx-shield-expire',
      KIKI_SUMMON: 'sfx-kiki-summon',
      KIKI_DISMISS: 'sfx-kiki-dismiss',
      KIKI_EXHAUSTED: 'sfx-kiki-exhausted',
      CHECKPOINT: 'sfx-checkpoint',
      LEVEL_COMPLETE: 'sfx-level-complete',
      ABILITY_UNLOCK: 'sfx-ability-unlock',
      GEM_COLLECT: 'sfx-gem-collect',
      UI_SELECT: 'sfx-ui-select',
    },
  },
} as const;
