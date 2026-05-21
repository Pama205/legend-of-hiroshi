# SCENE_REGISTRY.md

> Scope: All scenes — class name, file path, type, inputs, outputs, lifecycle notes.
> Load when creating or modifying any scene.

## Scene Types

| Type | Description |
|------|-------------|
| `base` | Engine scaffolding — no gameplay |
| `level` | Playable level with physics and entities |
| `cinematic` | Non-interactive narrative sequence |
| `ui` | Overlay HUD — runs in parallel with level scenes |

## Registry

### Base Scenes

| Class | File | Type | Launches | Receives |
|-------|------|------|----------|---------|
| `BootScene` | `scenes/base/BootScene.ts` | `base` | `PreloadScene` | nothing |
| `PreloadScene` | `scenes/base/PreloadScene.ts` | `base` | `MainMenuScene` | nothing |
| `MainMenuScene` | `scenes/base/MainMenuScene.ts` | `base` | `VillageScene` or last saved level | `SavedProgress` |
| `HUDScene` | `scenes/base/HUDScene.ts` | `ui` | — (parallel) | `HUDState` via EventBus |

### Level Scenes

| Class | File | World | Level | Reward Ability | Kiki |
|-------|------|-------|-------|---------------|------|
| `VillageScene` | `scenes/levels/VillageScene.ts` | 1 | 1 | none | no |
| `CherryRoadScene` | `scenes/levels/CherryRoadScene.ts` | 1 | 2 | `wind-dash` | no |
| `StoneRiverScene` | `scenes/levels/StoneRiverScene.ts` | 2 | 3 | none | no |
| `FoggyCliffScene` | `scenes/levels/FoggyCliffScene.ts` | 2 | 4 | `kiki-invoke` | yes |
| `DarkForestScene` | `scenes/levels/DarkForestScene.ts` | 3 | 5 | none | yes |
| `WhisperRuinsScene` | `scenes/levels/WhisperRuinsScene.ts` | 3 | 6 | `maternal-shield` | yes |
| `LavaPathScene` | `scenes/levels/LavaPathScene.ts` | 4 | 7 | none | yes |
| `DragonCaveScene` | `scenes/levels/DragonCaveScene.ts` | 4 | 8 | none | yes |

### Cinematic Scenes

| Class | File | Trigger | Transitions to |
|-------|------|---------|---------------|
| `CinematicScene` | `scenes/cinematic/CinematicScene.ts` | `CINEMATIC_START` event | any scene via `data.nextScene` |
| `ReencuentroScene` | `scenes/cinematic/ReencuentroScene.ts` | After DragonCaveScene | `MainMenuScene` (credits) |

## Scene Data Contract

```typescript
// Data passed via scene.start('SceneName', data)
interface SceneInitData {
  levelId: LevelId;
  equippedAbilities: [AbilityId?, AbilityId?]; // max 2
  checkpointIndex?: number;                    // resume from checkpoint
}

// Data emitted when a level ends
interface LevelCompleteData {
  levelId: LevelId;
  rewardAbility: AbilityId | null;
  collectedGems: number;
  timeElapsed: number;
}
```

## Scene Rules

- Every level scene MUST start `HUDScene` in parallel on `create()`.
- Every level scene MUST emit `LEVEL_COMPLETE` or `LEVEL_FAILED` before transitioning.
- `CinematicScene` receives the animation manifest via `data.manifest: CinematicManifest`.
- `PreloadScene` loads **all** shared assets. Level scenes load only their exclusive assets.
- No scene directly calls another scene's methods — use `EventBus` or `scene.start()`.

## Loadout Screen

Appears between levels 2–8. Implemented as a modal inside `MainMenuScene`, not a separate scene.

```typescript
interface LoadoutSelection {
  available: AbilityId[];      // abilities unlocked so far
  selected: [AbilityId?, AbilityId?]; // player picks max 2
  nextLevelId: LevelId;
}
```
