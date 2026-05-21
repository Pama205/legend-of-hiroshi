# AI_COMPANION.md

> Scope: Kiki — invocation logic, energy system, skill execution, pathfinding contract.
> Load when working on any Kiki behavior or companion mechanic.

## System Owner

`KikiCompanionSystem` — **File:** `src/game/systems/KikiCompanionSystem.ts`

This system is the **sole authority** over Kiki's energy, invocation timer, and skill dispatch.
`Kiki.ts` (entity) handles only rendering and animation. Never mutate Kiki energy from outside this system.

---

## Energy Model

```typescript
interface KikiEnergyState {
  current: number;       // 0–100
  max: 100;
  rechargeRate: number;  // units per second when not invoked (default: 5)
  invokeCost: number;    // flat cost per invocation (default: 25)
  skillCosts: Record<KikiSkillId, number>;  // additional cost per skill per second
}

const DEFAULT_ENERGY_STATE: KikiEnergyState = {
  current: 100,
  max: 100,
  rechargeRate: 5,
  invokeCost: 25,
  skillCosts: {
    'illuminate':       3,   // per second
    'activate-switch':  0,   // one-time cost only
    'distract-hazard':  4,   // per second
    'reveal-path':      2,   // per second
  },
};
```

**Energy recharges** at `rechargeRate` per second when Kiki is in `idle-follow` state.
**Energy depletes** at `invokeCost` on invocation + `skillCosts[skill]` per second while executing.

---

## Skills

| Skill | ID | Trigger | Effect | Duration |
|-------|----|---------|--------|----------|
| Illuminate | `illuminate` | Manual `INPUT_KIKI` in dark zones | Expands Hiroshi's light radius | While invoked |
| Activate Switch | `activate-switch` | Manual `INPUT_KIKI` near switch | Kiki moves to switch, activates it | One-shot |
| Distract Hazard | `distract-hazard` | Manual `INPUT_KIKI` near hazard | Hazard targets Kiki, not Hiroshi | 4 s |
| Reveal Path | `reveal-path` | Manual `INPUT_KIKI` in labyrinth | Kiki scouts ahead, marks false paths | 6 s |

### Skill Availability per Level

| Level | Available Skills |
|-------|-----------------|
| 1–3 | — (Kiki not present) |
| 4 | `kiki-invoke` (no active skills yet) |
| 5 | `illuminate`, `reveal-path` |
| 6 | `illuminate`, `distract-hazard` |
| 7 | `activate-switch`, `distract-hazard` |
| 8 | all |

---

## KikiCompanionSystem Contract

```typescript
class KikiCompanionSystem {
  init(scene: Phaser.Scene, kiki: Kiki, hiroshi: Hiroshi): void;

  process(delta: number): void;
  // - recharges energy when idle
  // - ticks skill energy cost when executing
  // - updates Kiki follow position toward Hiroshi

  invoke(skill: KikiSkillId): void;
  // Guard: energy >= invokeCost, Kiki not already invoked
  // Emits: KIKI_INVOKED, KIKI_ENERGY_CHANGED
  // Throws: KikiInvocationError if guards fail

  dismiss(): void;
  // Emits: KIKI_DISMISSED
  // Kiki returns to idle-follow

  getEnergy(): number;
  isInvoked(): boolean;
  canInvoke(): boolean;   // energy >= invokeCost && !isInvoked()

  destroy(): void;
}
```

---

## Pathfinding Contract

Kiki follows Hiroshi using **offset lerp** — not A* (no navmesh needed at current scale).

```typescript
// Follow behavior in process():
const TARGET_OFFSET = { x: -48, y: 0 };  // 48px left of Hiroshi
const LERP_FACTOR  = 0.08;               // smooth follow speed

kiki.x = Phaser.Math.Linear(kiki.x, hiroshi.x + TARGET_OFFSET.x, LERP_FACTOR);
kiki.y = Phaser.Math.Linear(kiki.y, hiroshi.y + TARGET_OFFSET.y, LERP_FACTOR);
```

When executing a skill that requires movement to a target (e.g., `activate-switch`):

```typescript
// Kiki moves to skillTarget, then triggers skill, then returns to follow
interface SkillTarget {
  x: number;
  y: number;
  interactionRadius: number;  // px — Kiki executes skill when within this radius
}
```

---

## Invocation Flow

```
INPUT_KIKI
  → KikiCompanionSystem.invoke(skill)
    → guard checks (energy, not already invoked)
    → energy -= invokeCost
    → EventBus.emit('KIKI_INVOKED', { skill })
      → Kiki.playSkillAnimation(skill)
      → AudioManager plays sfx-kiki-summon
      → HUDScene updates energy bar
    → system starts skill timer
    → energy ticks down per second
    → EventBus.emit('KIKI_ENERGY_CHANGED', { current, max })
  → skill completes OR dismissed
    → EventBus.emit('KIKI_SKILL_COMPLETE' | 'KIKI_DISMISSED')
    → Kiki transitions to returning → idle-follow
    → energy recharge resumes
```

---

## HUD Integration

`KikiCompanionSystem` emits `KIKI_ENERGY_CHANGED` every time energy changes (on tick and on invocation).
`HUDScene` renders the energy bar reactively from this event — no polling.

---

## Rules

- `KikiCompanionSystem` is instantiated **only** in scenes where `levelConfig.hasKiki === true`.
- If Kiki is not in the scene, `INPUT_KIKI` is ignored by the system.
- Energy never goes below 0 — clamp in `process()`.
- Skills are defined in `abilities.config.ts`, not hardcoded in this system.
- Kiki cannot be invoked while `KIKI_ENERGY_DEPLETED` is active — must recharge to at least `invokeCost`.
