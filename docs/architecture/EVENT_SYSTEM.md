# EVENT_SYSTEM.md

> Scope: Typed EventBus — all game events, payload types, publisher/subscriber map.
> Load when adding events or implementing cross-system communication.

## EventBus Contract

```typescript
// src/game/events/EventBus.ts
class EventBus {
  static emit<K extends keyof GameEvents>(event: K, data: GameEvents[K]): void;
  static on<K extends keyof GameEvents>(event: K, cb: (data: GameEvents[K]) => void, context?: object): void;
  static off<K extends keyof GameEvents>(event: K, cb: (data: GameEvents[K]) => void, context?: object): void;
  static once<K extends keyof GameEvents>(event: K, cb: (data: GameEvents[K]) => void, context?: object): void;
}
```

**Rule:** All listeners registered in `create()` must be removed in `shutdown()` using the same `context` reference.

---

## Full Event Registry

### Input Events

| Event | Payload | Publisher | Subscribers |
|-------|---------|-----------|-------------|
| `INPUT_MOVE` | `{ direction: 'left' \| 'right' \| 'none' }` | `InputManager` | `Hiroshi` |
| `INPUT_JUMP` | `void` | `InputManager` | `Hiroshi` |
| `INPUT_ABILITY_0` | `void` | `InputManager` | `AbilitySystem` |
| `INPUT_ABILITY_1` | `void` | `InputManager` | `AbilitySystem` |
| `INPUT_KIKI` | `void` | `InputManager` | `KikiCompanionSystem` |
| `INPUT_PAUSE` | `void` | `InputManager` | `GameScene` |

### Hiroshi Events

| Event | Payload | Publisher | Subscribers |
|-------|---------|-----------|-------------|
| `HIROSHI_DIED` | `void` | `Hiroshi` | `CheckpointSystem`, `AudioManager`, `HUDScene` |
| `HIROSHI_DAMAGED` | `{ amount: number; remainingHealth: number }` | `Hiroshi` | `EmotionSystem`, `HUDScene`, `AudioManager` |
| `HIROSHI_HEALED` | `{ amount: number }` | `Hiroshi` | `HUDScene` |
| `HIROSHI_LANDED` | `void` | `Hiroshi` | `AudioManager` |
| `ENTITY_STATE_CHANGED` | `{ entity: 'hiroshi' \| 'kiki'; from: string; to: string }` | `BaseEntity` | `AudioManager` |

### Ability Events

| Event | Payload | Publisher | Subscribers |
|-------|---------|-----------|-------------|
| `ABILITY_TRIGGERED` | `{ ability: AbilityId; slot: 0 \| 1 }` | `AbilitySystem` | `HUDScene`, `AudioManager` |
| `ABILITY_COOLDOWN_START` | `{ ability: AbilityId; durationMs: number }` | `AbilitySystem` | `HUDScene` |
| `ABILITY_COOLDOWN_END` | `{ ability: AbilityId }` | `AbilitySystem` | `HUDScene` |
| `ABILITY_UNLOCKED` | `{ ability: AbilityId }` | `LoadoutSystem` | `HUDScene`, `SaveService` |
| `ABILITY_EQUIPPED` | `{ ability: AbilityId; slot: 0 \| 1 }` | `LoadoutSystem` | `HUDScene` |
| `ABILITY_UNEQUIPPED` | `{ slot: 0 \| 1 }` | `LoadoutSystem` | `HUDScene` |

### Kiki Events

| Event | Payload | Publisher | Subscribers |
|-------|---------|-----------|-------------|
| `KIKI_INVOKED` | `{ skill: KikiSkillId }` | `KikiCompanionSystem` | `Kiki`, `AudioManager`, `HUDScene` |
| `KIKI_DISMISSED` | `void` | `KikiCompanionSystem` | `Kiki`, `AudioManager` |
| `KIKI_ENERGY_CHANGED` | `{ current: number; max: 100 }` | `KikiCompanionSystem` | `HUDScene` |
| `KIKI_SKILL_COMPLETE` | `{ skill: KikiSkillId }` | `Kiki` | `KikiCompanionSystem` |
| `KIKI_ENERGY_DEPLETED` | `void` | `KikiCompanionSystem` | `HUDScene`, `AudioManager` |

### Emotion Events

| Event | Payload | Publisher | Subscribers |
|-------|---------|-----------|-------------|
| `EMOTION_CHANGED` | `{ from: EmotionState; to: EmotionState }` | `EmotionSystem` | `HUDScene`, `AudioManager`, `VisualFXManager` |

### Level / Scene Events

| Event | Payload | Publisher | Subscribers |
|-------|---------|-----------|-------------|
| `LEVEL_COMPLETE` | `LevelCompleteData` | Level scene | `SaveService`, `CinematicManager` |
| `LEVEL_FAILED` | `{ levelId: LevelId }` | Level scene | Level scene (restart logic) |
| `CHECKPOINT_REACHED` | `{ index: number; levelId: LevelId }` | `CheckpointSystem` | `SaveService`, `AudioManager` |
| `CINEMATIC_START` | `{ manifest: CinematicManifest }` | `CinematicManager` | `CinematicScene` |
| `CINEMATIC_END` | `{ nextScene: string; data?: SceneInitData }` | `CinematicScene` | Level scene or `MainMenuScene` |

### Save Events

| Event | Payload | Publisher | Subscribers |
|-------|---------|-----------|-------------|
| `SAVE_SYNC_START` | `void` | `SaveService` | `HUDScene` (spinner) |
| `SAVE_SYNC_COMPLETE` | `void` | `SaveService` | `HUDScene` |
| `SAVE_SYNC_FAILED` | `{ error: string }` | `SaveService` | `HUDScene` |

---

## GameEvents Type Map

```typescript
// src/game/events/EventBus.ts — canonical type map

interface GameEvents {
  // Input
  INPUT_MOVE:         { direction: 'left' | 'right' | 'none' };
  INPUT_JUMP:         void;
  INPUT_ABILITY_0:    void;
  INPUT_ABILITY_1:    void;
  INPUT_KIKI:         void;
  INPUT_PAUSE:        void;

  // Hiroshi
  HIROSHI_DIED:       void;
  HIROSHI_DAMAGED:    { amount: number; remainingHealth: number };
  HIROSHI_HEALED:     { amount: number };
  HIROSHI_LANDED:     void;
  ENTITY_STATE_CHANGED: { entity: 'hiroshi' | 'kiki'; from: string; to: string };

  // Abilities
  ABILITY_TRIGGERED:      { ability: AbilityId; slot: 0 | 1 };
  ABILITY_COOLDOWN_START: { ability: AbilityId; durationMs: number };
  ABILITY_COOLDOWN_END:   { ability: AbilityId };
  ABILITY_UNLOCKED:       { ability: AbilityId };
  ABILITY_EQUIPPED:       { ability: AbilityId; slot: 0 | 1 };
  ABILITY_UNEQUIPPED:     { slot: 0 | 1 };

  // Kiki
  KIKI_INVOKED:         { skill: KikiSkillId };
  KIKI_DISMISSED:       void;
  KIKI_ENERGY_CHANGED:  { current: number; max: 100 };
  KIKI_SKILL_COMPLETE:  { skill: KikiSkillId };
  KIKI_ENERGY_DEPLETED: void;

  // Emotion
  EMOTION_CHANGED: { from: EmotionState; to: EmotionState };

  // Level
  LEVEL_COMPLETE:     LevelCompleteData;
  LEVEL_FAILED:       { levelId: LevelId };
  CHECKPOINT_REACHED: { index: number; levelId: LevelId };
  CINEMATIC_START:    { manifest: CinematicManifest };
  CINEMATIC_END:      { nextScene: string; data?: SceneInitData };

  // Save
  SAVE_SYNC_START:    void;
  SAVE_SYNC_COMPLETE: void;
  SAVE_SYNC_FAILED:   { error: string };
}
```

## Rules

- Never add a new event without adding it to `GameEvents` first.
- Never emit an event not in `GameEvents` — TypeScript will enforce this.
- Avoid event chains longer than 3 hops (A → B → C → D is a smell).
- `void` payload events: `EventBus.emit('INPUT_JUMP', undefined)`.
