# ROADMAP — Legend of Hiroshi
# Complete Development Plan: 0 → Production

> **For AI agents:** Read `AGENTS.md` first. Load only the architecture docs listed in each task.
> Each task is self-contained. Do not work on multiple tasks simultaneously.
> Run `npx tsc --noEmit` after every task. Run `npm run build` after every milestone.

---

## Quick Reference

| Key | Value |
|-----|-------|
| Engine | Phaser 3.88 + TypeScript strict + Vite 8 |
| Test runner | Vitest (install in M0) |
| Asset source | Kenney.nl (free, CC0) |
| Deploy target | Vercel |
| Build command | `npm run build` |
| Type check | `npx tsc --noEmit` |
| Test command | `npm run test` |

## Current State (as of project init)

| Component | Status |
|-----------|--------|
| Project scaffold | Done |
| TypeScript strict config | Done |
| EventBus (30 events typed) | Done |
| Types: game, ability, supabase | Done |
| Config: game, abilities, assets | Done |
| Entities: Hiroshi (full), Kiki (partial) | Done |
| Systems: Ability, Emotion, Loadout, Checkpoint | Done |
| Managers: Audio (full), Input (full), Cinematic (stub) | Done |
| Services: SaveService (full), ProgressService (full) | Done |
| Stores: playerStore, gameStore | Done |
| Scenes: Boot, Preload, MainMenu, HUD, Village (full) | Done |
| Scenes: Cinematic, Reencuentro (stubs) | Stub |
| Level scenes 2–8 | Missing |
| KikiCompanionSystem | Missing |
| Logger utility | Missing |
| Placeholder assets | Missing |
| Test suite | Missing |
| Loadout screen | Missing |

---

## MILESTONE 0 — Foundation
> Goal: testable codebase, Logger utility, placeholder assets in place.
> After this milestone: `npm run test` runs, `npm run dev` shows Village with visible sprites.

---

### TASK 0.1 — Create Logger utility
**Load docs:** none (standalone utility)
**File to create:** `src/game/utils/Logger.ts`

Implement a `Logger` class with static methods that wrap `console.*` but are gated by `import.meta.env.DEV`. In production builds all output is silenced.

```typescript
// Contract
class Logger {
  static debug(message: string, ...args: unknown[]): void
  static warn(message: string, ...args: unknown[]): void
  static error(message: string, ...args: unknown[]): void
}
```

Rules:
- `Logger.debug` only fires when `import.meta.env.DEV === true`
- `Logger.warn` and `Logger.error` always fire
- No `console.log` anywhere — only `console.debug`, `console.warn`, `console.error`
- Export as named export and as default

**Acceptance criteria:**
- `npx tsc --noEmit` passes with 0 errors
- `Logger.debug('x')` produces no output when `import.meta.env.DEV` is false
- Replace any remaining `console.log` in codebase with `Logger.debug`

---

### TASK 0.2 — Install and configure Vitest
**Load docs:** none
**Files to create/modify:**
- `vitest.config.ts` (create)
- `package.json` (add scripts)
- `src/game/utils/Logger.test.ts` (create — smoke test)

Install Vitest:
```bash
npm install --save-dev vitest @vitest/coverage-v8
```

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/game/systems/**', 'src/game/services/**', 'src/game/events/**', 'src/game/store/**'],
    },
  },
  resolve: {
    alias: {
      '@game':     resolve(__dirname, 'src/game'),
      '@scenes':   resolve(__dirname, 'src/game/scenes'),
      '@entities': resolve(__dirname, 'src/game/entities'),
      '@systems':  resolve(__dirname, 'src/game/systems'),
      '@managers': resolve(__dirname, 'src/game/managers'),
      '@services': resolve(__dirname, 'src/game/services'),
      '@store':    resolve(__dirname, 'src/game/store'),
      '@events':   resolve(__dirname, 'src/game/events'),
      '@gtypes':   resolve(__dirname, 'src/game/types'),
      '@config':   resolve(__dirname, 'src/game/config'),
    },
  },
});
```

Add to `package.json` scripts:
```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage"
```

Write `src/game/utils/Logger.test.ts` — verify Logger does not throw, debug is silenced in prod.

**Acceptance criteria:**
- `npm run test` runs and passes (minimum 1 test)
- `npm run build` still passes with 0 errors

---

### TASK 0.3 — Download and place placeholder assets
**Load docs:** `docs/architecture/ASSET_PIPELINE.md`
**Files affected:** `public/assets/` tree

Download Kenney assets and place them at the canonical paths defined in `ASSET_PIPELINE.md`. Use `curl` to download directly.

**Step 1 — Download Kenney Tiny Town pack (sprites + UI):**
```bash
curl -L "https://kenney.nl/assets/tiny-town" -o /tmp/tiny-town.zip
```
> Note: Kenney downloads require browser. Alternative: use Kenney's direct asset packs from GitHub mirror or generate geometric placeholders using Node canvas.

**Fallback — Generate geometric placeholder PNGs using Node.js script:**

Create `scripts/generate-placeholders.mjs`:
```javascript
// Generates solid-color PNG placeholders for all required asset keys
// Uses Jimp or canvas — install: npm install --save-dev jimp
// Run: node scripts/generate-placeholders.mjs
```

The script must generate:
- `public/assets/sprites/hiroshi/hiroshi-idle-01.png` — 48×48 blue rectangle
- `public/assets/sprites/kiki/kiki-idle-01.png` — 32×32 orange rectangle
- `public/assets/backgrounds/{level-id}-bg-layer-{1-4}.png` — 1280×720 gradient per world palette
- `public/assets/ui/hud-btn-*.png` — 64×64 semi-transparent circle per button
- `public/assets/ui/hud-btn-pause.png` — 44×44
- `public/assets/audio/sfx/*.ogg` — 0.5s silent OGG file (use ffmpeg: `ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t 0.5 -q:a 9 -acodec libvorbis output.ogg`)
- `public/assets/audio/music/*.ogg` — 30s silent OGG loop

Palette reference for backgrounds (from `docs/ai/art-direction.md`):
- World 1 layers: `#F6C7A1` → `#56704A`
- World 2 layers: `#74B7D3` → `#C8D7E1`
- World 3 layers: `#24303A` → `#324537`
- World 4 layers: `#8B4A3A` → `#3A3230`

**Acceptance criteria:**
- `npm run dev` shows VillageScene with a visible colored rectangle for Hiroshi
- No Phaser asset-load errors in browser console
- All paths match keys in `src/game/config/assets.config.ts` exactly

---

## MILESTONE 1 — Test Suite: Core Systems
> Goal: full unit test coverage for all existing systems and EventBus.
> After this milestone: `npm run test` covers EventBus, all 4 systems, stores, ProgressService.

---

### TASK 1.1 — EventBus tests
**Load docs:** `docs/architecture/EVENT_SYSTEM.md`
**File to create:** `src/game/events/EventBus.test.ts`

> Note: EventBus extends `Phaser.Events.EventEmitter`. In tests, mock Phaser:
```typescript
// vitest.config.ts already handles this via node environment
// Mock Phaser.Events.EventEmitter with a simple EventEmitter from Node
vi.mock('phaser', () => ({
  default: { Events: { EventEmitter: require('events').EventEmitter } }
}));
```

Test cases required:
1. `emit` + `on` — listener receives correct typed payload
2. `once` — fires exactly once
3. `off` — listener removed, no longer called
4. `off` with context — only removes listener matching context
5. All 28 event keys are valid (type-level check via `satisfies`)
6. Emitting unknown event key causes TypeScript compile error (verify via `// @ts-expect-error`)

**Acceptance criteria:**
- 6 tests pass
- `npm run test` exits 0

---

### TASK 1.2 — LoadoutSystem tests
**Load docs:** `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/systems/LoadoutSystem.test.ts`

Test cases required:
1. `init()` sets unlocked abilities, clears equipped slots
2. `equip(ability, slot)` places ability in correct slot
3. `equip()` throws `LoadoutError` when ability is not unlocked
4. `equip()` throws `LoadoutError` when both slots are filled and target slot is taken
5. `equip()` emits `ABILITY_EQUIPPED` with correct payload
6. `unequip(slot)` clears slot, emits `ABILITY_UNEQUIPPED`
7. `unlock(ability)` adds to unlocked list, emits `ABILITY_UNLOCKED`
8. `unlock(ability)` is idempotent — no duplicate unlock
9. `getEquipped()` returns a copy (mutations don't affect internal state)
10. `isEquipped()` returns correct boolean
11. MAX 2 abilities cap is enforced

**Acceptance criteria:**
- 11 tests pass
- No `any` in test file

---

### TASK 1.3 — AbilitySystem tests
**Load docs:** `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/systems/AbilitySystem.test.ts`

> `AbilitySystem` depends on `Phaser.Scene` (for `time.delayedCall`) and `Hiroshi` entity. Mock both:
```typescript
const mockScene = {
  time: {
    delayedCall: vi.fn(() => ({ remove: vi.fn(), getRemaining: vi.fn(() => 1000) }))
  }
};
const mockHiroshi = {
  getSprite: vi.fn(() => ({
    body: { setVelocityX: vi.fn() },
    setTint: vi.fn(), clearTint: vi.fn(),
  })),
  isFacingRight: vi.fn(() => true),
};
```

Test cases required:
1. `trigger('wind-dash')` sets velocity on Hiroshi sprite body
2. `trigger('wind-dash')` emits `ABILITY_COOLDOWN_START` with correct durationMs
3. `trigger('wind-dash')` when on cooldown — does nothing
4. `isOnCooldown()` returns false before trigger, true after
5. `trigger('maternal-shield')` calls `setTint` on sprite
6. `trigger('kiki-invoke')` emits `KIKI_INVOKED`
7. `destroy()` clears all cooldown timers

**Acceptance criteria:**
- 7 tests pass

---

### TASK 1.4 — EmotionSystem tests
**Load docs:** `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/systems/EmotionSystem.test.ts`

Test cases required:
1. Default emotion is `calm`
2. `setEmotion('fearful')` emits `EMOTION_CHANGED` with `{ from: 'calm', to: 'fearful' }`
3. `setEmotion('calm')` when already `calm` — does NOT emit event (no-op)
4. `getModifiers()` returns correct multipliers for each of 4 emotion states
5. `process()` with Hiroshi health < 25 transitions to `exhausted`
6. `process()` with Hiroshi health >= 25 does not auto-transition
7. `exhausted` state has `abilityBlocked: true`

Mock `Hiroshi` with `getHealth()` returning a configurable value.

**Acceptance criteria:**
- 7 tests pass

---

### TASK 1.5 — CheckpointSystem tests
**Load docs:** `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/systems/CheckpointSystem.test.ts`

Test cases required:
1. `init()` resets all checkpoints to `reached: false`
2. `registerReached(0)` sets `reached: true` on checkpoint 0
3. `registerReached(0)` twice — does NOT emit event twice (dedup)
4. `registerReached()` emits `CHECKPOINT_REACHED` with correct `{ index, levelId }`
5. `getLastReached()` returns null when no checkpoints reached
6. `getLastReached()` returns the highest-index reached checkpoint
7. `respawnHiroshi()` calls `hiroshi.getSprite().setPosition(x, y)` with correct coords
8. `respawnHiroshi()` calls `hiroshi.respawn()` with correct checkpoint index
9. `destroy()` clears checkpoint list

Mock Hiroshi: `{ getSprite: () => ({ setPosition: vi.fn() }), respawn: vi.fn() }`

**Acceptance criteria:**
- 9 tests pass

---

### TASK 1.6 — SaveService tests (Supabase mocked)
**Load docs:** `docs/architecture/SAVE_SYSTEM.md`
**File to create:** `src/game/services/SaveService.test.ts`

Mock Supabase entirely:
```typescript
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null }),
      signOut: vi.fn().mockResolvedValue({}),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ data: [], error: null }),
      upsert: vi.fn().mockResolvedValue({ error: null }),
    })),
  })),
}));
```

Mock `import.meta.env`:
```typescript
vi.stubEnv('VITE_SUPABASE_URL', 'http://localhost');
vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-key');
```

Test cases required:
1. `signIn()` sets `userId` correctly
2. `signOut()` clears `userId`
3. `loadProgress()` returns `emptyProgress()` when not signed in
4. `loadProgress()` reads from localStorage cache when available and fresh
5. `loadProgress()` fetches from Supabase when cache is stale/missing
6. `syncCheckpoint()` calls `upsert` with correct table and data
7. `syncLevelComplete()` upserts both progress and ability rows
8. `clearCache()` removes localStorage entry
9. EventBus `CHECKPOINT_REACHED` listener auto-calls `syncCheckpoint`
10. Failed sync retries once after 3s (use `vi.useFakeTimers`)

**Acceptance criteria:**
- 10 tests pass
- Supabase SDK never contacted in tests

---

### TASK 1.7 — Store tests
**Load docs:** none (simple state containers)
**File to create:** `src/game/store/playerStore.test.ts`

Test cases required:
1. `playerStore.get()` returns initial state
2. `playerStore.set('health', 50)` updates health without mutating other fields
3. `playerStore.reset()` restores full initial state
4. `playerStore.get()` returns readonly — external mutation has no effect
5. Same 4 tests for `gameStore`

**Acceptance criteria:**
- 8 tests pass

---

## MILESTONE 2 — KikiCompanionSystem
> Goal: Kiki is fully functional — invocable, energy-tracked, skills execute.
> After this milestone: levels that `hasKiki: true` can instantiate Kiki correctly.

---

### TASK 2.1 — Implement KikiCompanionSystem
**Load docs:** `docs/architecture/AI_COMPANION.md`, `docs/architecture/EVENT_SYSTEM.md`
**File to create:** `src/game/systems/KikiCompanionSystem.ts`

Full implementation per `AI_COMPANION.md` contract:

```typescript
export class KikiCompanionSystem {
  init(scene: Phaser.Scene, kiki: Kiki, hiroshi: Hiroshi): void
  process(delta: number): void   // recharge energy, tick skill cost, lerp follow
  invoke(skill: KikiSkillId): void  // guard: energy >= invokeCost, !isInvoked
  dismiss(): void
  getEnergy(): number
  isInvoked(): boolean
  canInvoke(): boolean
  destroy(): void
}
```

Energy model (from `AI_COMPANION.md`):
- `max: 100`, `rechargeRate: 5/s`, `invokeCost: 25`
- Skill costs per second: `illuminate: 3`, `activate-switch: 0`, `distract-hazard: 4`, `reveal-path: 2`

Follow behavior in `process()`:
```typescript
const LERP = 0.08;
const OFFSET_X = -48;
kiki.x = Phaser.Math.Linear(kiki.x, hiroshi.x + OFFSET_X, LERP);
kiki.y = Phaser.Math.Linear(kiki.y, hiroshi.y, LERP);
```

Events emitted: `KIKI_INVOKED`, `KIKI_DISMISSED`, `KIKI_ENERGY_CHANGED`, `KIKI_ENERGY_DEPLETED`

**Acceptance criteria:**
- `npx tsc --noEmit` passes
- `KikiCompanionSystem` can be instantiated in VillageScene without errors
- `invoke('illuminate')` emits `KIKI_INVOKED` event

---

### TASK 2.2 — Fix Kiki.ts partial stubs
**Load docs:** `docs/architecture/ENTITY_REGISTRY.md`
**File to modify:** `src/game/entities/Kiki.ts`

Fix two issues:
1. `particles` field: initialize the `ParticleEmitter` in `init()` using Phaser 3 particle API. Use the Kiki spritesheet as particle texture. Warm-yellow tint (`0xffd89c`), max 20 particles, low frequency.
2. `playSkillAnimation(skill)`: implement per-skill visual logic:
   - `illuminate`: increase sprite alpha to 1.0, tween scale 1.0→1.3→1.0
   - `reveal-path`: sprite flickers (tween alpha 1→0.3→1, 3 times)
   - `activate-switch` / `distract-hazard`: sprite moves to `skillTarget` then returns (target set via `setSkillTarget(x,y)`)
3. Add `setSkillTarget(x: number, y: number): void` method

**Acceptance criteria:**
- `setVisible(true)` does not throw
- `playSkillAnimation('illuminate')` creates a visible tween effect
- `npx tsc --noEmit` passes

---

### TASK 2.3 — KikiCompanionSystem tests
**Load docs:** `docs/architecture/AI_COMPANION.md`
**File to create:** `src/game/systems/KikiCompanionSystem.test.ts`

Mock `Kiki` and `Hiroshi` entities. Mock `Phaser.Math.Linear` to return predictable values.

Test cases required:
1. `init()` sets energy to 100
2. `canInvoke()` returns true when energy >= 25 and not invoked
3. `invoke()` deducts `invokeCost` from energy
4. `invoke()` emits `KIKI_INVOKED` with correct skill
5. `invoke()` when energy < 25 — throws `KikiInvocationError`
6. `invoke()` when already invoked — throws `KikiInvocationError`
7. `dismiss()` emits `KIKI_DISMISSED`, resets invoked state
8. `process()` increases energy at `rechargeRate * delta/1000` when idle
9. `process()` decreases energy at skill cost rate when invoked
10. Energy clamps to [0, 100] — never negative, never > 100
11. `KIKI_ENERGY_DEPLETED` emitted when energy reaches 0
12. `KIKI_ENERGY_CHANGED` emitted on every energy change

**Acceptance criteria:**
- 12 tests pass

---

### TASK 2.4 — Integrate KikiCompanionSystem into INPUT_KIKI flow
**Load docs:** `docs/architecture/AI_COMPANION.md`, `docs/architecture/INPUT_SYSTEM.md`
**Files to modify:** `src/game/scenes/levels/VillageScene.ts`

Wire `INPUT_KIKI` event in VillageScene (and use as pattern for all future level scenes):
```typescript
// In registerListeners():
EventBus.on('INPUT_KIKI', () => {
  if (this.kikiSystem?.canInvoke()) {
    this.kikiSystem.invoke('illuminate'); // default skill; levels define which skill
  }
}, this);
```

Note: VillageScene does NOT have Kiki (`hasKiki: false`), so `kikiSystem` is `null` in Village. Implement the null-guard pattern that all future level scenes will reuse.

**Acceptance criteria:**
- `INPUT_KIKI` event is handled gracefully in scenes without Kiki (no crash)
- `npx tsc --noEmit` passes

---

## MILESTONE 3 — World 1 Complete
> Goal: levels 1 and 2 fully playable with physics, collectibles, ability reward, and cinematic.
> After this milestone: a player can complete World 1 end-to-end.

---

### TASK 3.1 — VillageScene: add tilemap, physics, collectibles
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/ASSET_PIPELINE.md`
**File to modify:** `src/game/scenes/levels/VillageScene.ts`

Replace the empty `StaticGroup` platforms with a real Tiled tilemap:

1. Load `ASSET_KEYS.TILEMAP('village')` and `ASSET_KEYS.TILESET('village')` in `preload()`
2. In `create()`:
   ```typescript
   const map = this.make.tilemap({ key: 'village' });
   const tileset = map.addTilesetImage('village-tileset', 'village-tileset');
   const groundLayer = map.createLayer('Ground', tileset!, 0, 0);
   groundLayer!.setCollisionByProperty({ collides: true });
   this.physics.add.collider(this.hiroshi.getSprite(), groundLayer!);
   ```
3. Add gem collectibles group — static sprites from tilemap Object layer `Collectibles`
4. Add overlap: `hiroshi` + gems → destroy gem, increment `collectedGems`, emit `GEM_COLLECTED` (add to EventBus if missing)
5. Add level-end trigger zone — when Hiroshi reaches rightmost boundary, emit `LEVEL_COMPLETE`

Tilemap file `public/assets/tilemaps/village.json` must be created (Tiled JSON format, 1280×720, 16px tiles, Ground layer with `collides: true` property on solid tiles).

**Acceptance criteria:**
- Hiroshi stands on ground (does not fall through)
- Collecting a gem removes it from screen
- Reaching end of level emits `LEVEL_COMPLETE` event
- `npm run build` passes

---

### TASK 3.2 — Hiroshi animations: all states
**Load docs:** `docs/architecture/ENTITY_REGISTRY.md`, `docs/architecture/ASSET_PIPELINE.md`
**Files to modify:** `src/game/entities/Hiroshi.ts`, `src/game/scenes/base/PreloadScene.ts`

1. In `PreloadScene.preload()`, load Hiroshi spritesheet with correct frame size (48×48)
2. In `Hiroshi.init()`, create Phaser animations for all 7 states using `ASSET_KEYS.HIROSHI_SHEET`:

| State | Key | Frames | FPS | Repeat |
|-------|-----|--------|-----|--------|
| `idle` | `hiroshi-idle` | 0–3 | 8 | -1 |
| `run` | `hiroshi-run` | 4–11 | 12 | -1 |
| `jump` | `hiroshi-jump` | 12–15 | 10 | 0 |
| `fall` | `hiroshi-fall` | 16–19 | 10 | -1 |
| `use-ability` | `hiroshi-ability` | 20–23 | 14 | 0 |
| `hurt` | `hiroshi-hurt` | 24–27 | 12 | 0 |
| `dead` | `hiroshi-dead` | 28–31 | 8 | 0 |

3. In `transitionState()`, play the corresponding animation on state change
4. Fix `facingRight` mutation: set `facingRight = false` when `INPUT_MOVE { direction: 'left' }` is processed; `facingRight = true` when right

**Acceptance criteria:**
- Hiroshi plays idle animation when standing
- Hiroshi plays run animation when moving
- `facingRight` getter returns correct value after moving left
- `npx tsc --noEmit` passes

---

### TASK 3.3 — Implement CherryRoadScene (Level 2 — rewards wind-dash)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/scenes/levels/CherryRoadScene.ts`

Use `VillageScene.ts` as the reference pattern. CherryRoadScene specifics:
- World 1 palette: warm pinks and greens (from `docs/ai/art-direction.md`)
- Introduce falling obstacles (branches/rocks) — use Phaser `Group` with physics-enabled sprites, spawn from top at random x positions every 2–3 seconds
- No Kiki, no abilities required
- On level complete: emit `LEVEL_COMPLETE` with `rewardAbility: 'wind-dash'`
- `LoadoutSystem.unlock('wind-dash')` called on level complete

Tilemap: `public/assets/tilemaps/cherry-road.json` with `Ground` and `Collectibles` layers.

Register scene in `src/main.ts`:
```typescript
import { CherryRoadScene } from '@scenes/levels/CherryRoadScene';
// add to scene array
```

**Acceptance criteria:**
- CherryRoadScene loads without errors
- Falling obstacles appear and collide with Hiroshi (trigger `takeDamage`)
- `ABILITY_UNLOCKED { ability: 'wind-dash' }` is emitted on level complete
- Level transitions to LoadoutScreen (TASK 3.4) on complete
- `npx tsc --noEmit` passes

---

### TASK 3.4 — Implement LoadoutScreen (pre-level ability selection)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/scenes/base/LoadoutScene.ts`

Implement as a Phaser Scene (not a DOM modal). Receives `LoadoutSelection` data via `scene.start('LoadoutScene', data)`.

UI layout:
```
┌─────────────────────────────────┐
│  Choose your abilities (max 2)  │
│                                 │
│  [Wind Dash icon]  [slot empty] │
│                                 │
│         [CONFIRM]               │
└─────────────────────────────────┘
```

Logic:
1. Display unlocked abilities as selectable cards (Phaser `Image` + `Text` + `Rectangle` border)
2. Click/tap an ability card → toggles selection (max 2 simultaneously)
3. CONFIRM button only active when at least 1 ability selected
4. On confirm: `LoadoutSystem.equip()` for each selected slot, then `scene.start(nextLevelId_scene, sceneInitData)`

Register in `src/main.ts`.

**Acceptance criteria:**
- LoadoutScene renders ability cards for all unlocked abilities
- Cannot select more than 2 abilities (3rd tap deselects oldest)
- CONFIRM launches the correct next level scene with `equippedAbilities` in `SceneInitData`
- `npx tsc --noEmit` passes

---

### TASK 3.5 — Implement CinematicScene (clip player)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`
**File to modify:** `src/game/scenes/cinematic/CinematicScene.ts`

Replace the stub with a real clip player that reads from `CinematicManifest`:

```typescript
interface CinematicManifest {
  id: string;
  clips: CinematicClip[];  // array of { backgroundKey, dialogLines, durationMs }
  nextScene: string;
  nextSceneData?: SceneInitData;
}
```

Implementation:
1. Receive `manifest` via `init(data)`
2. Display each clip sequentially: full-screen background image + dialog text centered
3. Advance clip after `durationMs` OR on tap/click
4. After last clip: `EventBus.emit('CINEMATIC_END', ...)` then `scene.start(nextScene, nextSceneData)`
5. Skip button (top-right corner) — skips all remaining clips immediately

**Acceptance criteria:**
- First cinematic plays between levels 2 and 3 (ability reward unlock sequence)
- Dialog text is readable, background image fills screen
- Skip button works
- `npx tsc --noEmit` passes

---

### TASK 3.6 — Wire level progression: Village → CherryRoad → LoadoutScene → StoneRiver
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/SAVE_SYSTEM.md`
**Files to modify:** `VillageScene.ts`, `CherryRoadScene.ts`, `src/main.ts`

Implement the complete flow:
1. Village completes → `LEVEL_COMPLETE` event → `SaveService` syncs → transitions to `CherryRoadScene`
2. CherryRoad completes → emits `LEVEL_COMPLETE { rewardAbility: 'wind-dash' }` → `LoadoutSystem.unlock('wind-dash')` → play cinematic → transition to `LoadoutScene` with `{ available: ['wind-dash'], nextLevelId: 'stone-river' }`
3. `LoadoutScene` confirms → starts `StoneRiverScene` (stub scene — create minimal stub)

Create minimal `StoneRiverScene.ts` stub (just renders "Stone River — Coming Soon" text, no gameplay yet).

**Acceptance criteria:**
- Full World 1 flow navigable without crashes
- `LEVEL_COMPLETE` triggers save sync (verify with `SaveService.syncLevelComplete` spy in dev)
- `npx tsc --noEmit` passes
- `npm run build` passes

---

## MILESTONE 4 — World 2 Complete
> Goal: levels 3 and 4 fully playable. Wind-dash required. Kiki reward unlocked.
> After this milestone: player has all World 2 abilities.

---

### TASK 4.1 — Implement StoneRiverScene (Level 3 — requires wind-dash)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to modify:** `src/game/scenes/levels/StoneRiverScene.ts`

Replace stub with full implementation:
- World 2 palette: blues and grays (from `docs/ai/art-direction.md`)
- Slippery platform mechanic: platforms use reduced friction — Hiroshi slides on landing
  ```typescript
  body.setDragX(50); // low drag = slippery
  ```
- Moving platforms: 3 platforms that oscillate left-right using Phaser tweens
- Water hazard at bottom: trigger zone that emits `HIROSHI_DIED` on overlap
- `wind-dash` ability enables crossing a gap that is otherwise unreachable (gap width = 400px, Hiroshi max jump = 300px, wind-dash adds 600px velocity = 600ms × some units)
- Checkpoint at midpoint
- No Kiki

Tilemap: `public/assets/tilemaps/stone-river.json`

**Acceptance criteria:**
- Level loads with World 2 palette visible
- Moving platforms oscillate
- Water hazard respawns Hiroshi at last checkpoint
- Level is completable only with wind-dash equipped
- `npx tsc --noEmit` passes

---

### TASK 4.2 — Implement FoggyCliffScene (Level 4 — rewards kiki-invoke)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to modify:** `src/game/scenes/levels/FoggyCliffScene.ts`

Replace stub with full implementation:
- World 2 palette with added fog post-processing (use Phaser `Graphics` overlay with low alpha)
- Vertical moving platforms (up-down oscillation)
- Wind current zones: areas where Hiroshi is pushed in a direction
  ```typescript
  // In scene update():
  if (this.physics.overlap(hiroshi.getSprite(), windZone)) {
    body.setVelocityX(body.velocity.x + WIND_FORCE);
  }
  ```
- Reward on level complete: `kiki-invoke` unlocked + cinematic showing Kiki appearing for the first time

**Acceptance criteria:**
- Fog overlay visible (semi-transparent white Graphics layer)
- Wind zones push Hiroshi visibly
- `ABILITY_UNLOCKED { ability: 'kiki-invoke' }` emitted on complete
- `npx tsc --noEmit` passes

---

### TASK 4.3 — EmotionSystem: wire remaining triggers
**Load docs:** `docs/architecture/GAMEPLAY_SYSTEMS.md`, `docs/architecture/STATE_MACHINE.md`
**File to modify:** `src/game/systems/EmotionSystem.ts`

Currently only `exhausted` (low HP) is auto-triggered. Add:

1. `determined` trigger: when `maternal-shield` is active → `setEmotion('determined')`
   - Listen to `ABILITY_TRIGGERED { ability: 'maternal-shield' }` → set determined
   - Listen to shield expiry (use timer in AbilitySystem that emits `SHIELD_EXPIRED`) → revert to `calm`

2. `fearful` trigger (for use in World 3): expose a method `enterFearZone()` that scenes can call
   - EmotionSystem emits `EMOTION_CHANGED { from: 'calm', to: 'fearful' }`
   - When Kiki is invoked in fear zone → `setEmotion('calm')`

Add `enterFearZone()` and `exitFearZone()` to public interface.

**Acceptance criteria:**
- Maternal shield changes Hiroshi speed to 1.2× while active
- `enterFearZone()` correctly slows Hiroshi to 0.6×
- `exitFearZone()` restores speed
- All 7 existing EmotionSystem tests still pass after changes

---

### TASK 4.4 — World 2 integration tests
**Load docs:** `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/systems/EmotionSystem.test.ts` (update existing)

Add to `EmotionSystem.test.ts`:
1. `enterFearZone()` transitions to `fearful`
2. `exitFearZone()` transitions back to `calm`
3. `ABILITY_TRIGGERED` with `maternal-shield` triggers `determined` state
4. `determined` speed multiplier is 1.2

Total tests after update: 11

**Acceptance criteria:**
- 11 EmotionSystem tests pass
- `npm run build` passes

---

## MILESTONE 5 — World 3 Complete
> Goal: levels 5 and 6 playable. Kiki illumination + fear zones + maternal shield reward.

---

### TASK 5.1 — Implement DarkForestScene (Level 5 — low visibility + Kiki illumination)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/AI_COMPANION.md`, `docs/architecture/VISUAL_GUIDELINES.md`
**File to create:** `src/game/scenes/levels/DarkForestScene.ts`

Key mechanics:
- Darkness overlay: cover entire scene with near-opaque black `Graphics` layer
  ```typescript
  const darkness = this.add.graphics();
  darkness.fillStyle(0x000000, 0.85);
  darkness.fillRect(0, 0, 1280, 720);
  darkness.setDepth(10); // above everything except HUD
  ```
- Hiroshi light: circular cutout in darkness layer using Phaser mask or render texture. Radius: 180px.
- Kiki light: when invoked with `illuminate`, cutout radius expands to 300px, revealing hidden paths
- `KikiCompanionSystem` instantiated with skill `reveal-path` unlocked
- False path mechanic: some branching paths lead to dead ends (implement via tilemap Object layer `FalsePaths`)

Register scene in `src/main.ts`.

**Acceptance criteria:**
- Scene is dark — only Hiroshi's 180px radius is visible
- Invoking Kiki expands the visible area to 300px
- `npx tsc --noEmit` passes

---

### TASK 5.2 — Implement WhisperRuinsScene (Level 6 — fear zones + maternal shield reward)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to create:** `src/game/scenes/levels/WhisperRuinsScene.ts`

Key mechanics:
- Fear zones: rectangular trigger areas. On enter → `EmotionSystem.enterFearZone()` → Hiroshi slows
  ```typescript
  this.physics.add.overlap(hiroshi.getSprite(), fearZones, () => {
    this.emotionSystem.enterFearZone();
  });
  ```
- Visual feedback on fear: apply desaturation shader or tint `0x9999cc` on HUD overlay
- Kiki dispels fear: when invoked in a fear zone → `EmotionSystem.exitFearZone()`
- Reward: `maternal-shield` unlocked on level complete

Register scene in `src/main.ts`.

**Acceptance criteria:**
- Hiroshi visibly slows in fear zones
- Kiki invocation removes slow effect
- `ABILITY_UNLOCKED { ability: 'maternal-shield' }` emitted on complete
- `npx tsc --noEmit` passes

---

### TASK 5.3 — Implement maternal-shield ability effect (AbilitySystem)
**Load docs:** `docs/architecture/GAMEPLAY_SYSTEMS.md`, `docs/architecture/VISUAL_GUIDELINES.md`
**File to modify:** `src/game/systems/AbilitySystem.ts`

Currently `maternal-shield` only applies a tint. Full implementation:
1. Set Hiroshi immune to damage for `durationMs` (5000ms): add `isImmune` flag to `Hiroshi`
2. Visual: cyan glow around Hiroshi — create a `Graphics` circle (radius 100, color `0x88ccff`, alpha 0.4) that follows Hiroshi position
3. `EmotionSystem.setEmotion('determined')` while shield active
4. On expiry: clear immunity, remove glow, `EmotionSystem.setEmotion('calm')`, emit new event `SHIELD_EXPIRED`

Add `isImmune: boolean` getter to `Hiroshi`. In `takeDamage()`, return early if `isImmune`.

**Acceptance criteria:**
- Hiroshi takes no damage while shield is active
- Cyan glow appears for 5s then disappears
- `EMOTION_CHANGED { to: 'determined' }` emitted on activation
- `npx tsc --noEmit` passes

---

### TASK 5.4 — World 3 unit tests
**File to create:** `src/game/systems/AbilitySystem.test.ts` (update)

Add to `AbilitySystem.test.ts`:
1. `maternal-shield` calls `hiroshi.setImmune(true)` (requires `setImmune` method on Hiroshi mock)
2. After `durationMs`, `hiroshi.setImmune(false)` is called
3. `SHIELD_EXPIRED` event is emitted after duration

Total AbilitySystem tests after update: 10

**Acceptance criteria:**
- 10 AbilitySystem tests pass

---

## MILESTONE 6 — World 4 + Final Scene
> Goal: levels 7 and 8 playable. Cooperative Hiroshi+Kiki puzzles. ReencuentroScene interactive.

---

### TASK 6.1 — Implement LavaPathScene (Level 7 — cooperative puzzles)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/architecture/AI_COMPANION.md`
**File to create:** `src/game/scenes/levels/LavaPathScene.ts`

Key mechanics — cooperative puzzle flow:
1. **Pressure plate + small gap puzzle**: Hiroshi stands on a pressure plate trigger zone. This activates Kiki's `activate-switch` prompt in HUD. Player invokes Kiki → `KikiCompanionSystem.invoke('activate-switch')` → Kiki moves to a target position (gap opening) and emits `KIKI_SKILL_COMPLETE` → gate opens for Hiroshi.
   ```typescript
   // Puzzle data structure per puzzle instance
   interface CoopPuzzle {
     plateZone: Phaser.GameObjects.Zone;
     kikitargetX: number;
     kikitargetY: number;
     gateSprite: Phaser.GameObjects.Image;
   }
   ```
2. **Lava hazard**: lava at bottom of screen — instant kill on overlap (no respawn energy cost, just respawn)
3. Two cooperative puzzles in the level

Register scene in `src/main.ts`.

**Acceptance criteria:**
- Standing on pressure plate activates Kiki interaction prompt in HUD
- Kiki moves to target position after invocation
- Gate opens after Kiki reaches target
- Lava kills Hiroshi and respawns at checkpoint
- `npx tsc --noEmit` passes

---

### TASK 6.2 — Implement DragonCaveScene (Level 8 — narrative + gem puzzle)
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`, `docs/ai/gdd-levels-abilities.md`
**File to create:** `src/game/scenes/levels/DragonCaveScene.ts`

Key mechanics:
- Slow exploration — no combat, no hazards that kill instantly
- Gem socket puzzle: 3 pedestal zones. Player collects Memory Gems (collectibles scattered in level). Bringing a gem to the correct socket (proximity trigger) plays a short dialog cinematic clip and reveals a piece of the riddle.
- Riddle answer: player selects 1 of 3 options via UI cards (same layout as LoadoutScene)
- Correct answer → `LEVEL_COMPLETE` → triggers `ReencuentroScene`
- Wrong answer → dialog: "That is not the right path..." → sockets reset, riddle repeats

Data-driven riddle configuration:
```typescript
interface Riddle {
  question: string;
  options: { text: string; correct: boolean }[];
}
```

Register scene in `src/main.ts`.

**Acceptance criteria:**
- Memory gems appear and are collectible
- Gem sockets play a cinematic on fill
- Riddle options UI appears after all sockets filled
- Correct answer triggers level complete
- Wrong answer resets without crashing
- `npx tsc --noEmit` passes

---

### TASK 6.3 — Implement ReencuentroScene (Final interactive cinematic)
**Load docs:** `docs/ai/gdd-levels-abilities.md`
**File to modify:** `src/game/scenes/cinematic/ReencuentroScene.ts`

Replace stub with full interactive cinematic:
1. Play a CinematicScene-style sequence: Hiroshi approaches the dragon, dialog reveals the dragon is his mother transformed
2. Interactive decision moment: two glowing options appear
   - Option A: "Break the spell with love" (correct — true ending)
   - Option B: "Leave and return stronger" (alternate ending)
3. Option A selected:
   - Full-screen white flash (Phaser tween alpha overlay)
   - Dragon transforms back to mother (sprite change)
   - Final dialog lines
   - Credits text sequence
   - `scene.start('MainMenuScene')`
4. Option B selected:
   - Shorter dialog
   - `scene.start('MainMenuScene')` with save note `alternateEnding: true`

**Acceptance criteria:**
- Both endings reachable
- White flash tween plays on Option A
- No crashes on either path
- Returns to MainMenu in both cases
- `npx tsc --noEmit` passes

---

### TASK 6.4 — CinematicManager: complete implementation
**Load docs:** `docs/architecture/SCENE_REGISTRY.md`
**File to modify:** `src/game/managers/CinematicManager.ts`

Replace stub with full implementation:
1. `play(manifest)` should pause the active level scene (`scene.scene.pause(currentLevelKey)`) before starting cinematic
2. After cinematic ends (`CINEMATIC_END` event), resume the paused level OR start the next scene
3. `destroy()` should remove its `CINEMATIC_END` listener

```typescript
class CinematicManager {
  init(scene: Phaser.Scene): void
  play(manifest: CinematicManifest, returnToScene?: string): void
  destroy(): void
}
```

**Acceptance criteria:**
- Level scene is paused (not destroyed) during inter-level cinematics
- Cinematic end correctly resumes or transitions
- `npx tsc --noEmit` passes

---

## MILESTONE 7 — HUD Complete
> Goal: HUD is fully interactive, touch-ready, ability icons with cooldown, Kiki bar animated.
> After this milestone: the game is fully playable on mobile browser.

---

### TASK 7.1 — HUDScene: touch buttons
**Load docs:** `docs/architecture/INPUT_SYSTEM.md`, `docs/architecture/VISUAL_GUIDELINES.md`
**File to modify:** `src/game/scenes/base/HUDScene.ts`

Implement the full HUD button layout from `INPUT_SYSTEM.md`:

```
Bottom-left: [LEFT] [RIGHT] — 64×64 each
Bottom-right: [JUMP] — 80×80
Right side (above jump): [ABILITY-0] [ABILITY-1] [KIKI] — 56×56 each
Top-left: [PAUSE] — 44×44
```

Each button:
1. Load from `ASSET_KEYS.HUD.*` sprite
2. `setInteractive({ useHandCursor: true })`
3. `on('pointerdown')` → emit corresponding `INPUT_*` event
4. `on('pointerup')` → for LEFT/RIGHT, emit `INPUT_MOVE { direction: 'none' }`
5. Set `setScrollFactor(0)` — buttons fixed to camera

**Acceptance criteria:**
- All 7 buttons visible on screen
- Tapping LEFT moves Hiroshi left
- Tapping JUMP makes Hiroshi jump
- Buttons do not scroll with the camera
- `npx tsc --noEmit` passes

---

### TASK 7.2 — HUDScene: ability icons with cooldown visual
**Load docs:** `docs/architecture/INPUT_SYSTEM.md`, `docs/architecture/GAMEPLAY_SYSTEMS.md`
**File to modify:** `src/game/scenes/base/HUDScene.ts`

Add ability slot display:
1. Two ability icon slots visible above the ability buttons
2. Listen to `ABILITY_EQUIPPED` → display ability icon in correct slot using `ASSET_KEYS.ABILITY_ICONS[ability]`
3. Listen to `ABILITY_COOLDOWN_START` → draw a clock-hand sweep overlay using `Graphics.arc()` that depletes over `durationMs`
4. Listen to `ABILITY_COOLDOWN_END` → remove sweep overlay, restore full icon opacity
5. `ABILITY_UNEQUIPPED` → show empty slot placeholder

**Acceptance criteria:**
- Equipped ability icon appears in correct slot
- Cooldown arc animates correctly
- Empty slot shows placeholder
- `npx tsc --noEmit` passes

---

### TASK 7.3 — HUDScene: Kiki energy bar animation
**Load docs:** `docs/architecture/AI_COMPANION.md`
**File to modify:** `src/game/scenes/base/HUDScene.ts`

Enhance the existing Kiki energy bar:
1. Animate bar fill change with Phaser tween instead of instant redraw (tween width over 200ms)
2. Color changes: green (>50%), amber (20-50%), red (<20%)
3. Flash animation when `KIKI_ENERGY_DEPLETED` event fires (bar flashes red 3 times)
4. Kiki icon (`ASSET_KEYS.HUD.KIKI_ENERGY_BAR`) displayed next to bar
5. Hide bar entirely in scenes where `hasKiki === false`

**Acceptance criteria:**
- Bar animates smoothly on energy change
- Color changes at correct thresholds
- Bar hidden in VillageScene and CherryRoadScene
- Flash on depletion plays correctly

---

### TASK 7.4 — HUD: pause menu
**Load docs:** `docs/architecture/STATE_MACHINE.md`
**File to modify:** `src/game/scenes/base/HUDScene.ts`

Implement pause overlay:
1. `INPUT_PAUSE` event → toggle pause state
2. When paused: `this.scene.pause(activeLevelSceneKey)` + show semi-transparent overlay with:
   - "PAUSED" text centered
   - "Continue" button → resume
   - "Quit to Menu" button → `scene.stop(levelKey)`, `scene.start('MainMenuScene')`
3. When resumed: `this.scene.resume(activeLevelSceneKey)` + hide overlay

**Acceptance criteria:**
- Pause/resume works without visual glitches
- "Quit to Menu" returns to main menu cleanly (no dangling EventBus listeners)
- Pause state prevents Hiroshi from moving (level scene is actually paused, not just unresponsive)

---

### TASK 7.5 — HUD EventBus listener cleanup audit
**Load docs:** `docs/architecture/EVENT_SYSTEM.md`
**File to modify:** `src/game/scenes/base/HUDScene.ts`

Audit all EventBus subscriptions in HUDScene:
1. List every `EventBus.on()` call in `create()` / `registerListeners()`
2. Verify every one has a corresponding `EventBus.off()` in `shutdown()`
3. Add any missing `off()` calls

**Acceptance criteria:**
- Every `EventBus.on()` in HUDScene has a matching `EventBus.off()` in `shutdown()`
- `npx tsc --noEmit` passes
- Running game multiple times without page reload shows no duplicate event handling

---

## MILESTONE 8 — Supabase Auth + Full Persistence
> Goal: real user accounts, progress persists across sessions.

---

### TASK 8.1 — Auth UI: sign in / sign up screen
**Load docs:** `docs/architecture/SAVE_SYSTEM.md`
**File to create:** `src/game/scenes/base/AuthScene.ts`

Simple Phaser scene with form-like UI (Phaser DOM elements or Graphics + Text + interactive zones):
1. Email input (use Phaser DOM input: `this.add.dom(x, y, 'input', 'type:email')`)
2. Password input
3. "Sign In" button → `SaveService.signIn(email, password)` → on success: `scene.start('MainMenuScene')`
4. "Play as Guest" button → skips auth, uses local-only progress
5. Error display on auth failure

Register before MainMenuScene in scene order.

**Acceptance criteria:**
- Auth form renders correctly
- Successful sign-in transitions to MainMenu
- Invalid credentials show error message (no crash)
- "Play as Guest" bypasses auth and reaches MainMenu
- `npx tsc --noEmit` passes

---

### TASK 8.2 — Wire SaveService to game startup
**Load docs:** `docs/architecture/SAVE_SYSTEM.md`
**Files to modify:** `src/main.ts`, `src/game/scenes/base/MainMenuScene.ts`

1. Instantiate `SaveService` as a singleton in `src/main.ts` — attach to `window` in DEV for debugging:
   ```typescript
   export const saveService = new SaveService();
   if (import.meta.env.DEV) (window as Window & { saveService: SaveService }).saveService = saveService;
   ```
2. In `MainMenuScene.create()`, call `saveService.loadProgress()` and store result in `ProgressService`
3. Pass loaded progress to `LoadoutScene` so previously saved loadouts are pre-selected
4. Show loading indicator while `loadProgress()` is pending

**Acceptance criteria:**
- MainMenu shows loading spinner while fetching progress
- Previously equipped abilities are pre-selected in LoadoutScene
- Guest mode still works (empty progress, no spinner)
- `npx tsc --noEmit` passes

---

### TASK 8.3 — Progress display on MainMenu
**Load docs:** `docs/architecture/SAVE_SYSTEM.md`
**File to modify:** `src/game/scenes/base/MainMenuScene.ts`

Add progress summary to main menu:
1. Display completed levels count: "Levels: 3/8"
2. Show unlocked abilities as small icons
3. "Continue" button if any level is in progress (starts from last checkpoint)
4. "New Game" button (resets local progress, prompts confirmation)

**Acceptance criteria:**
- Completed levels count updates after playing
- "Continue" starts from the correct level and checkpoint
- "New Game" resets progress (calls `saveService.clearCache()` + prompts)

---

### TASK 8.4 — SaveService integration tests (with real localStorage)
**Load docs:** `docs/architecture/SAVE_SYSTEM.md`
**File to modify:** `src/game/services/SaveService.test.ts`

Add integration-level tests using `vi.spyOn(localStorage, 'setItem')` and `vi.spyOn(localStorage, 'getItem')`:
1. Progress is written to localStorage after `loadProgress()` from Supabase
2. Cache is read on second call to `loadProgress()` within 5 minutes
3. Cache is invalidated after `clearCache()`
4. `SAVE_SYNC_START` and `SAVE_SYNC_COMPLETE` events fire around `loadProgress()`

Add 4 tests. Total SaveService tests after: 14.

**Acceptance criteria:**
- 14 SaveService tests pass

---

## MILESTONE 9 — Visual Polish + Audio + Performance
> Goal: game looks and sounds as designed. 60 FPS maintained.

---

### TASK 9.1 — Parallax refinement per level
**Load docs:** `docs/architecture/VISUAL_GUIDELINES.md`
**Files to modify:** All 8 level scenes

Audit all parallax background implementations. Each scene must have exactly 4 layers with scroll factors `0.1, 0.3, 0.6, 0.9` matching the pattern in `VillageScene.ts`. Verify placeholder assets cover the full 1280×720 canvas at each scroll factor without gaps or seams.

For any scene missing correct parallax: add the 4 background layers following the VillageScene pattern.

**Acceptance criteria:**
- All 8 levels have 4 parallax layers
- No visible seams or background gaps during camera scroll
- `npm run build` passes

---

### TASK 9.2 — Audio: emotion music layers
**Load docs:** `docs/architecture/AUDIO_GUIDELINES.md`
**File to modify:** `src/game/managers/AudioManager.ts`

Implement the emotion audio layer (currently stubbed):
1. Load `music-fear-layer.ogg` in PreloadScene (a low drone loop)
2. In `EMOTION_CHANGED` handler:
   - `{ to: 'fearful' }` → fade in fear layer over 1s (add second sound instance at low volume, tween to 0.3)
   - `{ to: 'calm' }` → fade out fear layer over 1s
3. Ensure fear layer loops independently from main BGM

**Acceptance criteria:**
- Fear layer music audibly fades in on `fearful` emotion
- Fear layer fades out on `calm` emotion
- Main BGM continues uninterrupted during transition
- `npx tsc --noEmit` passes

---

### TASK 9.3 — Kiki particle effects
**Load docs:** `docs/architecture/VISUAL_GUIDELINES.md`, `docs/architecture/ENTITY_REGISTRY.md`
**File to modify:** `src/game/entities/Kiki.ts`

Fully implement the particle system (currently `particles` field crashes on access):
1. In `init()`, create particle emitter after sprite:
   ```typescript
   this.particles = this.scene.add.particles(x, y, 'kiki', {
     speed: { min: 20, max: 60 },
     scale: { start: 0.4, end: 0 },
     alpha: { start: 0.8, end: 0 },
     tint: 0xffd89c,
     lifespan: 600,
     frequency: 80,
     quantity: 2,
     maxParticles: 20,
   });
   ```
2. Particles follow Kiki position every frame via `particles.setPosition(sprite.x, sprite.y)` in `update()`
3. On `setVisible(false)` → `particles.stop()`; on `setVisible(true)` → `particles.start()`
4. On skill execution: burst emit 40 particles at once

**Acceptance criteria:**
- Warm-yellow particle trail visible when Kiki is invoked
- Particle burst on skill activation
- No frame-rate drop (max 20 active particles maintained)
- `npx tsc --noEmit` passes

---

### TASK 9.4 — Performance audit
**Load docs:** `docs/architecture/PERFORMANCE.md`
**Files to check:** All level scenes

Run the game in development mode and verify against `PERFORMANCE.md` budgets:

Checklist per scene:
- [ ] Draw calls per frame < 50 (visible in Phaser debug panel: `this.game.config.fps.showDebug = true` in DEV)
- [ ] Active game objects < 200 (check `this.children.length`)
- [ ] Particles < 80 total across all emitters
- [ ] Level-exclusive textures unloaded in `shutdown()` using `this.textures.remove(key)`
- [ ] No `new` allocations inside `update()` loops
- [ ] No `Array.find()` or `Array.filter()` in `update()` — use indexed maps

Fix any violations found. Document findings as inline comments.

**Acceptance criteria:**
- `npm run dev` shows ≥ 55 FPS in VillageScene on a mid-range mobile browser (Chrome DevTools mobile emulation — Moto G4 preset)
- No memory leaks after 5 scene transitions (check Chrome DevTools Memory tab)

---

### TASK 9.5 — AudioManager: complete destroy() and EMOTION_CHANGED stub
**Load docs:** `docs/architecture/AUDIO_GUIDELINES.md`
**File to modify:** `src/game/managers/AudioManager.ts`

1. Verify all 12 EventBus listeners registered in `registerListeners()` have corresponding `off()` in `destroy()`
2. Add fear layer tracking: `private fearLayerSound: Phaser.Sound.BaseSound | null = null`
3. `destroy()` must stop and destroy fear layer if active

**Acceptance criteria:**
- `AudioManager.destroy()` called twice does not throw
- No dangling sounds after scene transition
- `npx tsc --noEmit` passes

---

### TASK 9.6 — Full playtest pass
**Load docs:** All docs as needed
**No code changes** — this is a verification task

Play through the complete game from BootScene to ReencuentroScene (both endings). Verify:
- [ ] All 8 levels load without errors
- [ ] All 3 abilities function as designed
- [ ] Kiki skills work in levels 5–8
- [ ] Cinematics play between levels
- [ ] Progress saves and loads correctly
- [ ] HUD updates correctly throughout
- [ ] No stuck states or softlocks
- [ ] Both ReencuentroScene endings work

Document any bugs found as GitHub Issues before proceeding to Milestone 10.

**Acceptance criteria:**
- Game completable start to finish with 0 crashes
- `npm run test` passes (all tests)
- `npm run build` passes

---

## MILESTONE 10 — Vercel Deploy
> Goal: game publicly accessible at hiroshi-game.vercel.app.

---

### TASK 10.1 — Environment variables and Vercel config
**Load docs:** `docs/ai/tech-stack.md`
**Files to create:** `vercel.json`

Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": null,
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Add to `.gitignore`:
```
.env.local
.env.production.local
```

Document required Vercel environment variables:
```
VITE_SUPABASE_URL     → Supabase project URL
VITE_SUPABASE_ANON_KEY → Supabase anon key
```

**Acceptance criteria:**
- `vercel.json` exists and is valid JSON
- `.env.local` is gitignored (not committed)
- `npm run build` succeeds locally before deploy
- `npx tsc --noEmit` passes

---

### TASK 10.2 — GitHub push and Vercel deploy
**Load docs:** `docs/ai/tech-stack.md`

1. Ensure all changes are committed:
   ```bash
   git add .
   git status   # verify nothing untracked that shouldn't be
   git commit -m "feat: complete game implementation — ready for deploy"
   git push origin main
   ```
2. In Vercel dashboard:
   - Connect GitHub repo
   - Set environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   - Framework preset: "Other"
   - Build command: `npm run build`
   - Output directory: `dist`
3. Trigger deploy

**Acceptance criteria:**
- Vercel build log shows 0 errors
- Public URL loads the game in browser
- No console errors in production build
- `npm run preview` locally mirrors production behavior

---

### TASK 10.3 — Production smoke test
**Load docs:** none

Open the Vercel URL on:
- [ ] Desktop Chrome
- [ ] Desktop Firefox
- [ ] Mobile Chrome (Android)
- [ ] Mobile Safari (iOS if available)

Verify:
- [ ] Game loads in < 4 seconds on 4G (Chrome DevTools → Network → Fast 4G)
- [ ] Phaser renders at ≥ 55 FPS on mobile
- [ ] Supabase auth works on production URL (HTTPS required)
- [ ] Progress saves and reloads correctly across sessions
- [ ] Touch buttons work on mobile

**Acceptance criteria:**
- Game fully playable on all 3 tested platforms
- No CORS errors in console
- Save/load cycle works end-to-end in production

---

## MILESTONE 11 — Test Suite Completion
> Goal: all systems have unit tests. Coverage report generated.
> This milestone can be done in parallel with other milestones after M1.

---

### TASK 11.1 — KikiCompanionSystem additional edge case tests
**File to modify:** `src/game/systems/KikiCompanionSystem.test.ts`

Add edge cases:
1. Calling `dismiss()` when not invoked — no error, no event emitted
2. `process()` called with `delta = 0` — no energy change
3. Energy exactly at `invokeCost` (25) — `canInvoke()` returns true
4. Energy at 24 — `canInvoke()` returns false
5. Energy overflow guard — `process()` never sets energy > 100

Total after: 17 tests.

---

### TASK 11.2 — Integration test: Hiroshi + AbilitySystem + EmotionSystem
**File to create:** `src/game/integration/hiroshi-systems.test.ts`

Test the interaction of 3 systems together (no Phaser — all mocked):
1. Wind-dash trigger → Hiroshi velocity increases in correct direction
2. Maternal shield trigger → Hiroshi becomes immune → takes no damage
3. Maternal shield expire → Hiroshi takes damage again
4. EmotionSystem exhausted → AbilitySystem blocked (`abilityBlocked: true`)
5. Hiroshi at low HP → EmotionSystem auto-triggers `exhausted` → HUD receives `EMOTION_CHANGED`

**Acceptance criteria:**
- 5 integration tests pass
- No Phaser import in test file (fully mocked)

---

### TASK 11.3 — Generate and review coverage report
**Command:** `npm run test:coverage`

Target coverage thresholds (add to `vitest.config.ts`):
```typescript
coverage: {
  thresholds: {
    lines: 70,
    functions: 75,
    branches: 65,
  }
}
```

Review report. Identify any critical code paths with 0 coverage. Add targeted tests for any missing branch coverage in `LoadoutSystem`, `CheckpointSystem`, or `SaveService`.

**Acceptance criteria:**
- `npm run test:coverage` exits 0
- Line coverage ≥ 70% across targeted modules
- No critical system function at 0% coverage

---

## Summary

| Milestone | Tasks | Key Deliverable |
|-----------|-------|----------------|
| M0 — Foundation | 3 | Logger + Vitest + Placeholder assets |
| M1 — Test Suite | 7 | All core systems tested |
| M2 — Kiki System | 4 | Kiki fully functional |
| M3 — World 1 | 6 | Levels 1–2 playable end-to-end |
| M4 — World 2 | 4 | Levels 3–4 + wind-dash required |
| M5 — World 3 | 4 | Levels 5–6 + fear zones + Kiki |
| M6 — World 4 + Final | 4 | All 8 levels + endings |
| M7 — HUD | 5 | Touch-ready HUD |
| M8 — Auth + Save | 4 | Real user accounts + persistence |
| M9 — Polish | 6 | 60 FPS + audio + particles |
| M10 — Deploy | 3 | Live on Vercel |
| M11 — Tests | 3 | Coverage ≥ 70% |
| **Total** | **53** | **Production-ready game** |

---

## Global Constraints (apply to every task)

1. Run `npx tsc --noEmit` after every task. Never leave TypeScript errors.
2. Run `npm run test` after every milestone. Never break existing tests.
3. No `any` type. No `as unknown`. Use proper generics.
4. No `console.log`. Use `Logger.debug()`.
5. All EventBus subscriptions registered in `create()` must be removed in `shutdown()`.
6. All new scenes must be registered in `src/main.ts`.
7. All assets must use keys from `src/game/config/assets.config.ts`.
8. All Supabase operations through `SaveService` only.
9. Max 2 abilities equipped — enforced in `LoadoutSystem` only.
10. Kiki energy managed by `KikiCompanionSystem` only.
