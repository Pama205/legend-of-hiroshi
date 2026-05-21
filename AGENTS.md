# AGENTS.md — Legend of Hiroshi

> Entry point for all AI agents. Read this file first, always.

## Project Snapshot

| Key | Value |
|-----|-------|
| Name | Legend of Hiroshi |
| Type | 2D narrative platformer — cinematic, child-friendly |
| Stack | Phaser 3 · TypeScript (strict) · Vite · Supabase · Vercel |
| Platform | Web (primary) → Android via CapacitorJS (future phase) |
| Status | **Pre-code / Documentation phase** — no src/ exists yet |
| Target | 60 FPS on mid-range mobile browsers |

## Documentation Index

Load these docs only when working on the relevant system. Never load all at once.

| File | Purpose | Load when... |
|------|---------|--------------|
| `docs/architecture/ARCHITECTURE.md` | Layer map, data flow, module boundaries | Starting any new system |
| `docs/architecture/SCENE_REGISTRY.md` | All scenes: type, inputs, outputs, lifecycle | Creating or modifying scenes |
| `docs/architecture/ENTITY_REGISTRY.md` | Hiroshi, Kiki, base entity contracts | Working on entities |
| `docs/architecture/GAMEPLAY_SYSTEMS.md` | AbilitySystem, EmotionSystem, LoadoutSystem | Working on game mechanics |
| `docs/architecture/EVENT_SYSTEM.md` | Typed EventBus — all game events | Adding events or cross-system communication |
| `docs/architecture/STATE_MACHINE.md` | FSM for Hiroshi, Kiki, Game, Scene | Working on state transitions |
| `docs/architecture/AI_COMPANION.md` | Kiki invocation, energy, exclusive skills | Working on Kiki behavior |
| `docs/architecture/SAVE_SYSTEM.md` | Supabase schema, SaveService contract | Working on persistence |
| `docs/architecture/INPUT_SYSTEM.md` | Keyboard, touch, HUD controls | Working on input handling |
| `docs/architecture/ASSET_PIPELINE.md` | Naming, paths, resolutions, formats | Adding or referencing assets |
| `docs/architecture/AUDIO_GUIDELINES.md` | Audio layers, events, AudioManager | Working on sound |
| `docs/architecture/VISUAL_GUIDELINES.md` | Palettes, lighting rules, style constraints | Working on visuals/shaders |
| `docs/architecture/PERFORMANCE.md` | CPU/GPU budgets, optimization rules | Optimizing or profiling |
| `docs/architecture/MOBILE_GUIDELINES.md` | Touch layout, safe areas, APK rules | **Future phase — Android only** |
| `docs/ai/art-direction.md` | Color palettes, character design, UI style | Referencing art/design |
| `docs/ai/gdd-levels-abilities.md` | 8-level structure, ability rewards, story beats | Designing levels or abilities |

## Naming Conventions

| Artifact | Pattern | Example |
|----------|---------|---------|
| Scene class | `PascalCase` + `Scene` suffix | `DarkForestScene` |
| Scene file | `PascalCase` + `Scene.ts` | `DarkForestScene.ts` |
| Entity class | `PascalCase` | `Hiroshi`, `Kiki` |
| System class | `PascalCase` + `System` | `AbilitySystem` |
| Manager class | `PascalCase` + `Manager` | `AudioManager` |
| Service class | `PascalCase` + `Service` | `SaveService` |
| Store module | `camelCase` + `Store` | `playerStore` |
| Event name | `SCREAMING_SNAKE_CASE` | `KIKI_INVOKED`, `ABILITY_EQUIPPED` |
| Sprite asset | `kebab-case` + frame index | `hiroshi-run-01.png` |
| Audio asset | `sfx-` or `music-` prefix | `sfx-kiki-summon.ogg` |
| Constants | `SCREAMING_SNAKE_CASE` | `MAX_ABILITIES_EQUIPPED` |
| Type/Interface | `PascalCase`, no `I` prefix | `PlayerState`, `AbilityConfig` |
| Config files | `kebab-case.config.ts` | `levels.config.ts` |

## Absolute Rules

1. **Never duplicate logic.** If a system exists, extend it — do not re-implement.
2. **All events go through `EventBus`.** No direct cross-system method calls.
3. **TypeScript strict mode is non-negotiable.** No `any`, no `as unknown`.
4. **Scene data flows one-way:** `SceneManager → Scene → Systems → Entities`.
5. **All Supabase calls go through `SaveService` only.** Never call Supabase directly from scenes.
6. **Max 2 abilities equipped per level.** Enforced in `LoadoutSystem`, not in UI.
7. **Kiki energy is managed by `AI_COMPANION` system only.** No external mutations.
8. **Assets must match paths in `ASSET_PIPELINE.md` exactly.** No hardcoded paths in scenes.
9. **No `console.log` in production code.** Use the internal `Logger` utility.
10. **Each file has one responsibility.** No scene that is also a system.

## Source Tree (target structure)

```
src/
  game/
    scenes/
      base/        BootScene · PreloadScene · MainMenuScene · HUDScene
      levels/      VillageScene → DragonCaveScene (8 scenes)
      cinematic/   CinematicScene · ReencuentroScene
    entities/      Hiroshi.ts · Kiki.ts · base/
    systems/       AbilitySystem · EmotionSystem · LoadoutSystem · CheckpointSystem
    managers/      AudioManager · InputManager · CinematicManager
    services/      SaveService · ProgressService
    store/         playerStore · gameStore
    events/        EventBus.ts
    types/         game.types · ability.types · supabase.types
    config/        game.config · levels.config · abilities.config
public/
  assets/
    sprites/  backgrounds/  audio/music/  audio/sfx/  ui/
```

## Current Phase Tracker

| Phase | Status |
|-------|--------|
| Documentation | In progress |
| Project init (Vite + Phaser) | Pending |
| Core scenes (Boot → MainMenu) | Pending |
| Hiroshi entity + physics | Pending |
| Kiki entity + AI companion | Pending |
| World 1 levels (1–2) | Pending |
| World 2 levels (3–4) | Pending |
| World 3 levels (5–6) | Pending |
| World 4 levels (7–8) + Final | Pending |
| Supabase persistence | Pending |
| Vercel deploy | Pending |
| Android / CapacitorJS | Future |
