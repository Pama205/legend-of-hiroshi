# ENTITY_REGISTRY.md

> Scope: Hiroshi, Kiki, and base entity contracts — properties, methods, state ownership.
> Load when creating or modifying entities.

## Base Entity Contract

```typescript
abstract class BaseEntity {
  // Required
  protected scene: Phaser.Scene;
  protected sprite: Phaser.Physics.Arcade.Sprite;
  protected currentState: string;

  // Must implement
  abstract init(x: number, y: number): void;
  abstract update(delta: number): void;
  abstract destroy(): void;

  // Provided
  getSprite(): Phaser.Physics.Arcade.Sprite;
  getPosition(): { x: number; y: number };
  setState(state: string): void;   // triggers EventBus.emit(ENTITY_STATE_CHANGED)
}
```

---

## Hiroshi

**File:** `src/game/entities/Hiroshi.ts`

### Properties

| Property | Type | Owner | Notes |
|----------|------|-------|-------|
| `health` | `number` (0–100) | `Hiroshi` | 0 → emit `HIROSHI_DIED` |
| `emotionState` | `EmotionState` | `EmotionSystem` | Read-only from Hiroshi |
| `equippedAbilities` | `[AbilityId?, AbilityId?]` | `LoadoutSystem` | Read-only from Hiroshi |
| `velocity` | `Phaser.Math.Vector2` | `Hiroshi` | Set via InputManager events |
| `isGrounded` | `boolean` | `Hiroshi` | Updated by Arcade Physics |
| `facingRight` | `boolean` | `Hiroshi` | Drives sprite flip |

### State Machine

States: `idle` · `run` · `jump` · `fall` · `use-ability` · `hurt` · `dead`

See `STATE_MACHINE.md` for full transition table.

### Animation Keys

| State | Key |
|-------|-----|
| `idle` | `hiroshi-idle` |
| `run` | `hiroshi-run` |
| `jump` | `hiroshi-jump` |
| `fall` | `hiroshi-fall` |
| `use-ability` | `hiroshi-ability` |
| `hurt` | `hiroshi-hurt` |
| `dead` | `hiroshi-dead` |

### Methods (public interface)

```typescript
class Hiroshi extends BaseEntity {
  init(x: number, y: number): void;
  update(delta: number): void;
  takeDamage(amount: number): void;     // triggers EmotionSystem check
  respawn(checkpointIndex: number): void;
  triggerAbility(slot: 0 | 1): void;   // delegates to AbilitySystem
  destroy(): void;
}
```

### Rules

- Hiroshi does NOT handle his own physics constants — they live in `game.config.ts`.
- Hiroshi does NOT play audio — emits events, `AudioManager` reacts.
- Hiroshi does NOT know about Kiki — communication via EventBus only.

---

## Kiki

**File:** `src/game/entities/Kiki.ts`

### Properties

| Property | Type | Owner | Notes |
|----------|------|-------|-------|
| `energy` | `number` (0–100) | `AI_COMPANION system` | Depletes on invocation |
| `isInvoked` | `boolean` | `AI_COMPANION system` | True while active |
| `activeSkill` | `KikiSkillId \| null` | `AI_COMPANION system` | Current executing skill |
| `position` | `Phaser.Math.Vector2` | `Kiki` | Follows Hiroshi when idle |
| `particleEmitter` | `Phaser.GameObjects.Particles.ParticleEmitter` | `Kiki` | Glow FX |

### Kiki Skill IDs

```typescript
type KikiSkillId = 'illuminate' | 'activate-switch' | 'distract-hazard' | 'reveal-path';
```

### Methods (public interface)

```typescript
class Kiki extends BaseEntity {
  init(x: number, y: number): void;
  update(delta: number): void;
  // All invocation logic lives in AI_COMPANION.md — do NOT add here
  setVisible(visible: boolean): void;
  playSkillAnimation(skill: KikiSkillId): void;
  destroy(): void;
}
```

### Rules

- Kiki's energy and invocation timer are managed **exclusively** by `KikiCompanionSystem`.
- Kiki never moves autonomously — her pathfinding is handled by `KikiCompanionSystem.update()`.
- Kiki emits `KIKI_SKILL_COMPLETE` when a skill animation finishes.
- Kiki is NOT spawned in levels 1–3 (see `SCENE_REGISTRY.md`).

---

## Obstacle / Platform Entities

Not named classes — use Phaser `StaticGroup` + `TilemapLayer`.

```typescript
// Tilemap-based platform config per scene
interface PlatformConfig {
  tilemapKey: string;       // e.g. 'tilemap-dark-forest'
  tilesetName: string;      // e.g. 'tileset-forest'
  collisionLayer: string;   // layer name in Tiled
  hazardLayer?: string;     // optional — spikes, water
}
```

## Entity Spawn Contract

All entities are spawned via scene, not constructed directly:

```typescript
// In scene.create():
this.hiroshi = new Hiroshi(this, spawnX, spawnY);
this.kiki    = new Kiki(this, spawnX - 40, spawnY);  // only if hasKiki === true
```
