# ASSET_PIPELINE.md

> Scope: Canonical asset naming, directory paths, resolutions, formats, and Phaser loader keys.
> Load when adding assets or referencing them in scenes.

## Directory Structure

```
public/assets/
  sprites/
    hiroshi/       hiroshi-{state}-{frame:02}.png
    kiki/          kiki-{state}-{frame:02}.png
    obstacles/     {level-id}-{obstacle}-{frame:02}.png
    collectibles/  gem-{color}-{frame:02}.png
  backgrounds/
    {level-id}-bg-layer-{n}.png    (parallax layers, n = 1..4, 1=farthest)
  tilemaps/
    {level-id}.json                (Tiled JSON format)
    {level-id}-tileset.png
  ui/
    hud-{element}.png              (btn-jump, btn-left, btn-right, etc.)
    icon-ability-{ability-id}.png
    icon-kiki-energy.png
  audio/
    music/   music-{level-id}.ogg · music-menu.ogg · music-cinematic.ogg
    sfx/     sfx-{action}.ogg
```

---

## Naming Rules

| Asset type | Pattern | Example |
|------------|---------|---------|
| Hiroshi sprite | `hiroshi-{state}-{frame:02}.png` | `hiroshi-run-01.png` |
| Kiki sprite | `kiki-{state}-{frame:02}.png` | `kiki-invoke-03.png` |
| Background layer | `{levelId}-bg-layer-{n}.png` | `dark-forest-bg-layer-1.png` |
| Tilemap | `{levelId}.json` | `stone-river.json` |
| Tileset | `{levelId}-tileset.png` | `stone-river-tileset.png` |
| UI button | `hud-btn-{action}.png` | `hud-btn-jump.png` |
| Ability icon | `icon-ability-{abilityId}.png` | `icon-ability-wind-dash.png` |
| Music | `music-{levelId}.ogg` | `music-dark-forest.ogg` |
| SFX | `sfx-{action}.ogg` | `sfx-kiki-summon.ogg` |

**Rules:**
- Lowercase kebab-case only — no spaces, no underscores, no uppercase.
- Frame indices are zero-padded to 2 digits: `01`, `02`, ... `12`.
- No version suffixes in filenames (`-v2`, `-final`). Git tracks versions.

---

## Resolutions

| Asset | Resolution | Notes |
|-------|-----------|-------|
| Hiroshi spritesheet | 48×48 px per frame | Displayed at 2x scale in-game |
| Kiki spritesheet | 32×32 px per frame | Displayed at 2x scale |
| Background layers | 1280×720 px | One per parallax depth |
| Tileset | 16×16 px tiles | Phaser TilemapLayer |
| UI buttons | 64×64 px | Display at native resolution |
| Ability icons | 48×48 px | HUD slot icons |

---

## Phaser Loader Key Convention

Loader keys match the filename without extension and path:

```typescript
// In PreloadScene or level scene preload():
this.load.spritesheet('hiroshi', 'assets/sprites/hiroshi/hiroshi-idle-01.png', {
  frameWidth: 48,
  frameHeight: 48,
});

this.load.image('dark-forest-bg-layer-1', 'assets/backgrounds/dark-forest-bg-layer-1.png');

this.load.tilemapTiledJSON('dark-forest', 'assets/tilemaps/dark-forest.json');

this.load.audio('music-dark-forest', 'assets/audio/music/music-dark-forest.ogg');
this.load.audio('sfx-kiki-summon',   'assets/audio/sfx/sfx-kiki-summon.ogg');
```

**Rule:** Loader key = filename without extension. Never construct keys dynamically with string concatenation.

---

## Centralized Asset Key Map

All keys are declared in `src/game/config/assets.config.ts` — never hardcoded inline:

```typescript
// assets.config.ts
export const ASSET_KEYS = {
  HIROSHI_SHEET:    'hiroshi',
  KIKI_SHEET:       'kiki',
  BG: {
    DARK_FOREST: (layer: 1|2|3|4) => `dark-forest-bg-layer-${layer}`,
    // ... all levels
  },
  TILEMAP: {
    DARK_FOREST: 'dark-forest',
    // ...
  },
  AUDIO: {
    MUSIC: {
      DARK_FOREST: 'music-dark-forest',
      // ...
    },
    SFX: {
      KIKI_SUMMON: 'sfx-kiki-summon',
      // ...
    },
  },
} as const;
```

---

## Shared vs Level-Exclusive Assets

| Loaded in | Assets |
|-----------|--------|
| `PreloadScene` | Hiroshi sheet, Kiki sheet, all UI, all SFX |
| Individual level scene | That level's tilemap, tileset, backgrounds, music |

Never load level-exclusive assets in `PreloadScene` — increases initial load time.

---

## Format Requirements

| Format | Use | Notes |
|--------|-----|-------|
| `.png` | All sprites, UI, backgrounds | Transparent background required for characters |
| `.json` | Tilemaps (Tiled format) | Export from Tiled with embedded tileset disabled |
| `.ogg` | All audio | Single format — no MP3/WAV in production |
