# ARCHITECTURE.md

> Scope: Layer map, module boundaries, data flow, dependency rules.
> Load this doc at the start of any new system implementation.

## Layer Map

```
┌─────────────────────────────────────────────┐
│  PRESENTATION LAYER                         │
│  Scenes (Phaser Scene subclasses)           │
│  HUDScene · CinematicScene · Level Scenes   │
├─────────────────────────────────────────────┤
│  ENTITY LAYER                               │
│  Hiroshi · Kiki · BaseEntity                │
│  Own: physics body, sprite, state machine   │
├─────────────────────────────────────────────┤
│  SYSTEM LAYER                               │
│  AbilitySystem · EmotionSystem              │
│  LoadoutSystem · CheckpointSystem           │
│  Stateless processors — receive entities    │
├─────────────────────────────────────────────┤
│  MANAGER LAYER                              │
│  AudioManager · InputManager                │
│  CinematicManager                           │
│  Stateful singletons — own resources        │
├─────────────────────────────────────────────┤
│  SERVICE LAYER                              │
│  SaveService · ProgressService              │
│  All I/O — Supabase, localStorage           │
├─────────────────────────────────────────────┤
│  STORE LAYER (in-memory state)              │
│  playerStore · gameStore                    │
│  Single source of truth for runtime state  │
├─────────────────────────────────────────────┤
│  INFRASTRUCTURE                             │
│  EventBus · Logger · game.config            │
│  Phaser GameConfig · Vite env vars          │
└─────────────────────────────────────────────┘
```

## Dependency Rules

| Layer | Can import | Cannot import |
|-------|-----------|---------------|
| Scene | Entities, Systems, Managers, EventBus, Store | Services directly, other Scenes |
| Entity | EventBus, types | Systems, Managers, Services, Scenes |
| System | Entities (as params), EventBus, Store | Scenes, Services, other Systems |
| Manager | EventBus, Store, Services | Scenes, Entities, Systems |
| Service | Store, types, Supabase SDK | Any game layer |
| Store | types only | Everything else |
| EventBus | types only | Everything else |

## Data Flow

```
User Input
  → InputManager
    → EventBus.emit(INPUT_*)
      → Scene.update()
        → System.process(entity)
          → Entity state mutation
            → EventBus.emit(ENTITY_*)
              → HUDScene re-render
              → AudioManager.play()
              → SaveService.sync() (on checkpoint)
```

## Scene Lifecycle Contract

Every scene MUST implement this lifecycle in this order:

```typescript
// 1. preload()  — load assets declared in ASSET_PIPELINE.md
// 2. create()   — instantiate entities, register EventBus listeners, start systems
// 3. update()   — call system.process(), read input, update camera
// 4. shutdown() — remove EventBus listeners, destroy entities, release textures
```

**Rule:** `shutdown()` must mirror every subscription made in `create()`.

## Module Boundaries

| Module | Owns | Does NOT own |
|--------|------|--------------|
| `AbilitySystem` | Ability activation logic, cooldowns | Loadout selection, UI rendering |
| `EmotionSystem` | Fear/calm state, visual feedback triggers | Audio playback, sprite swapping |
| `LoadoutSystem` | Equipped ability slots, pre-level selection | Ability effects, energy management |
| `CheckpointSystem` | Checkpoint registration, restore on death | Save to cloud (delegates to SaveService) |
| `AI_COMPANION (Kiki)` | Energy pool, invocation timer, skill dispatch | Hiroshi physics, scene navigation |
| `InputManager` | Raw input normalization, touch/keyboard unification | Game logic, entity movement |
| `AudioManager` | Sound playback, music layers, volume | When/why to play (driven by events) |
| `SaveService` | Supabase read/write, local cache | Game state logic, UI |

## Config Strategy

| Config type | Location | Format |
|------------|----------|--------|
| Phaser engine config | `src/game/config/game.config.ts` | TypeScript object |
| Level definitions | `src/game/config/levels.config.ts` | `LevelConfig[]` typed array |
| Ability definitions | `src/game/config/abilities.config.ts` | `AbilityConfig[]` typed array |
| Environment vars | `.env.local` | Vite `VITE_` prefix |
| Asset paths | `src/game/config/assets.config.ts` | Typed constant map |

## Key TypeScript Contracts

```typescript
// Base contracts — all systems and entities extend these

interface GameConfig {
  width: 1280;
  height: 720;
  targetFPS: 60;
  physics: 'arcade';
  gravity: { y: 800 };
}

interface LevelConfig {
  id: LevelId;           // 'village' | 'cherry-road' | ... (8 values)
  world: WorldId;        // 1 | 2 | 3 | 4
  sceneClass: string;    // 'VillageScene'
  requiredAbilities: AbilityId[];
  rewardAbility: AbilityId | null;
  checkpoints: number;
  hasKiki: boolean;
}

type LevelId = 'village' | 'cherry-road' | 'stone-river' | 'foggy-cliffs'
             | 'dark-forest' | 'whisper-ruins' | 'lava-path' | 'dragon-cave';

type WorldId = 1 | 2 | 3 | 4;

type AbilityId = 'wind-dash' | 'kiki-invoke' | 'maternal-shield';
```
