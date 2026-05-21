# GAMEPLAY_SYSTEMS.md

> Scope: AbilitySystem, EmotionSystem, LoadoutSystem, CheckpointSystem — contracts, rules, interfaces.
> Load when implementing or modifying any game mechanic.

## System Contract

All systems are **stateless processors** — they receive entities as parameters, read from Store, emit events. They do NOT hold entity references as instance properties.

```typescript
interface GameSystem {
  init(scene: Phaser.Scene): void;
  process(entity: BaseEntity, delta: number): void;
  destroy(): void;
}
```

---

## AbilitySystem

**File:** `src/game/systems/AbilitySystem.ts`

### Responsibility

Execute ability effects when triggered. Manage cooldown timers. Emit results.

### Ability Definitions

```typescript
interface AbilityConfig {
  id: AbilityId;
  name: string;
  cooldownMs: number;
  durationMs: number | null;  // null = instant
  energyCost: number;         // 0 if no energy cost (only kiki has energy)
  animationKey: string;
}

// abilities.config.ts — data-driven
const ABILITIES: Record<AbilityId, AbilityConfig> = {
  'wind-dash': {
    id: 'wind-dash',
    name: 'Wind Dash',
    cooldownMs: 3000,
    durationMs: 600,
    energyCost: 0,
    animationKey: 'hiroshi-ability',
  },
  'kiki-invoke': {
    id: 'kiki-invoke',
    name: 'Invoke Kiki',
    cooldownMs: 0,           // cooldown managed by KikiCompanionSystem (energy-based)
    durationMs: null,
    energyCost: 25,          // deducted from Kiki energy pool
    animationKey: 'kiki-summon',
  },
  'maternal-shield': {
    id: 'maternal-shield',
    name: 'Maternal Shield',
    cooldownMs: 8000,
    durationMs: 5000,
    energyCost: 0,
    animationKey: 'hiroshi-shield',
  },
};
```

### Methods

```typescript
class AbilitySystem {
  init(scene: Phaser.Scene): void;
  trigger(ability: AbilityId, hiroshi: Hiroshi): void;
  // emits: ABILITY_TRIGGERED, ABILITY_COOLDOWN_START, ABILITY_COOLDOWN_END
  isOnCooldown(ability: AbilityId): boolean;
  getRemainingCooldown(ability: AbilityId): number; // ms
  destroy(): void;
}
```

### Rules

- `AbilitySystem` does NOT select which abilities are available — that is `LoadoutSystem`.
- `AbilitySystem` does NOT invoke Kiki — it emits `KIKI_INVOKED`, `KikiCompanionSystem` reacts.
- Effects (physics impulse, shaders) are applied directly to the entity inside `trigger()`.

---

## EmotionSystem

**File:** `src/game/systems/EmotionSystem.ts`

### Responsibility

Track Hiroshi's emotional state. Apply gameplay modifiers based on emotion.

### Emotion States

```typescript
type EmotionState = 'calm' | 'fearful' | 'determined' | 'exhausted';

interface EmotionModifiers {
  speedMultiplier: number;   // e.g. 0.6 when fearful
  jumpMultiplier: number;
  abilityBlocked: boolean;   // true if exhausted
}

const EMOTION_MODIFIERS: Record<EmotionState, EmotionModifiers> = {
  calm:       { speedMultiplier: 1.0, jumpMultiplier: 1.0, abilityBlocked: false },
  fearful:    { speedMultiplier: 0.6, jumpMultiplier: 0.8, abilityBlocked: false },
  determined: { speedMultiplier: 1.2, jumpMultiplier: 1.1, abilityBlocked: false },
  exhausted:  { speedMultiplier: 0.5, jumpMultiplier: 0.7, abilityBlocked: true  },
};
```

### Triggers

| Trigger | Resulting Emotion |
|---------|------------------|
| Entering fear zone (WhisperRuins) | `fearful` |
| Kiki dispels fear zone | `calm` |
| Maternal Shield active | `determined` |
| Health < 25% | `exhausted` |
| Checkpoint reached | `calm` |

### Methods

```typescript
class EmotionSystem {
  init(scene: Phaser.Scene): void;
  process(hiroshi: Hiroshi, delta: number): void;
  setEmotion(state: EmotionState): void;
  // emits: EMOTION_CHANGED
  getModifiers(): EmotionModifiers;
  destroy(): void;
}
```

---

## LoadoutSystem

**File:** `src/game/systems/LoadoutSystem.ts`

### Responsibility

Manage which abilities the player has equipped. Enforce the 2-ability cap. Gate pre-level selection.

```typescript
interface LoadoutState {
  unlockedAbilities: AbilityId[];
  equippedAbilities: [AbilityId?, AbilityId?];  // HARD CAP = 2
}

class LoadoutSystem {
  init(abilities: AbilityId[]): void;           // from SaveService on level start
  equip(ability: AbilityId, slot: 0 | 1): void;
  // emits: ABILITY_EQUIPPED, ABILITY_UNEQUIPPED
  unequip(slot: 0 | 1): void;
  unlock(ability: AbilityId): void;
  // emits: ABILITY_UNLOCKED
  getEquipped(): [AbilityId?, AbilityId?];
  isEquipped(ability: AbilityId): boolean;
  destroy(): void;
}
```

### Rules

- `equip()` throws `LoadoutError` if both slots are already filled.
- The 2-ability cap is enforced HERE, never in UI code.
- `LoadoutSystem` is initialized fresh on each level start.

---

## CheckpointSystem

**File:** `src/game/systems/CheckpointSystem.ts`

### Responsibility

Register checkpoint positions per level. Restore Hiroshi on death. Delegate cloud save.

```typescript
interface Checkpoint {
  index: number;
  x: number;
  y: number;
  reached: boolean;
}

class CheckpointSystem {
  init(checkpoints: Checkpoint[]): void;
  registerReached(index: number): void;
  // emits: CHECKPOINT_REACHED → SaveService.sync() is called by SaveService listener
  getLastReached(): Checkpoint | null;
  respawnHiroshi(hiroshi: Hiroshi): void;
  destroy(): void;
}
```

### Rules

- `CheckpointSystem` emits `CHECKPOINT_REACHED` — `SaveService` listens and persists.
- `CheckpointSystem` never calls `SaveService` directly.
