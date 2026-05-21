# STATE_MACHINE.md

> Scope: Finite State Machines for Hiroshi, Kiki, Game, and Scene lifecycle.
> Load when implementing or debugging state transitions.

## Implementation Pattern

All FSMs use a typed state string union. Transitions are validated — invalid transitions throw in development mode.

```typescript
interface FSMTransition<S extends string> {
  from: S | S[];
  to: S;
  guard?: () => boolean;   // optional condition
  onEnter?: () => void;    // side effect on enter
  onExit?: () => void;     // side effect on exit
}
```

---

## Hiroshi FSM

**States:** `idle` · `run` · `jump` · `fall` · `use-ability` · `hurt` · `dead`

### Transition Table

| From | To | Trigger | Guard |
|------|----|---------|-------|
| `idle` | `run` | `INPUT_MOVE` (left/right) | — |
| `idle` | `jump` | `INPUT_JUMP` | `isGrounded === true` |
| `idle` | `use-ability` | `INPUT_ABILITY_0/1` | ability not on cooldown |
| `run` | `idle` | `INPUT_MOVE` (none) | — |
| `run` | `jump` | `INPUT_JUMP` | `isGrounded === true` |
| `run` | `use-ability` | `INPUT_ABILITY_0/1` | ability not on cooldown |
| `jump` | `fall` | vertical velocity > 0 | — |
| `fall` | `idle` | `HIROSHI_LANDED` | — |
| `use-ability` | `idle` | ability `durationMs` elapsed | — |
| `idle` \| `run` \| `fall` | `hurt` | `HIROSHI_DAMAGED` | `health > 0` |
| `hurt` | `idle` | hurt animation complete | — |
| any | `dead` | `HIROSHI_DIED` | — |
| `dead` | `idle` | `respawn()` called | — |

### Rules

- `use-ability` state does NOT block `hurt` — damage interrupts abilities.
- `dead` is terminal until `respawn()` is explicitly called by `CheckpointSystem`.
- `EmotionSystem` modifiers apply to speed/jump in `run` and `jump` states.

---

## Kiki FSM

**States:** `dormant` · `idle-follow` · `invoked` · `executing-skill` · `returning`

### Transition Table

| From | To | Trigger | Guard |
|------|----|---------|-------|
| `dormant` | `idle-follow` | Scene has `hasKiki === true` | — |
| `idle-follow` | `invoked` | `KIKI_INVOKED` | `energy > 0` |
| `invoked` | `executing-skill` | skill animation starts | — |
| `executing-skill` | `returning` | `KIKI_SKILL_COMPLETE` | — |
| `returning` | `idle-follow` | Kiki reaches follow position | — |
| `invoked` \| `executing-skill` | `idle-follow` | `KIKI_DISMISSED` | — |
| `idle-follow` \| `invoked` | `dormant` | `KIKI_ENERGY_DEPLETED` | — |

---

## Game FSM

**States:** `boot` · `main-menu` · `loadout` · `playing` · `paused` · `cinematic` · `game-over` · `level-complete`

### Transition Table

| From | To | Trigger |
|------|----|---------|
| `boot` | `main-menu` | `PreloadScene` complete |
| `main-menu` | `loadout` | level selected (worlds 2–4) |
| `main-menu` | `playing` | level 1 selected (no loadout) |
| `loadout` | `playing` | loadout confirmed |
| `playing` | `paused` | `INPUT_PAUSE` |
| `paused` | `playing` | `INPUT_PAUSE` again |
| `playing` | `cinematic` | `CINEMATIC_START` |
| `cinematic` | `playing` | `CINEMATIC_END` (nextScene = level) |
| `cinematic` | `main-menu` | `CINEMATIC_END` (nextScene = menu) |
| `playing` | `level-complete` | `LEVEL_COMPLETE` |
| `playing` | `game-over` | `HIROSHI_DIED` (no checkpoints remaining) |
| `level-complete` | `loadout` \| `playing` | next level starts |
| `game-over` | `playing` | retry from last checkpoint |
| `game-over` | `main-menu` | player exits |

---

## Scene Lifecycle FSM

Each Phaser scene follows this internal lifecycle:

```
created → preloading → ready → active → paused → shutdown → destroyed
```

| Phaser Hook | Internal State | Action |
|-------------|---------------|--------|
| `preload()` | `preloading` | Load assets |
| `create()` | `ready → active` | Spawn entities, register listeners |
| `update()` | `active` | Process systems, read input |
| `pause()` | `paused` | Freeze systems, keep listeners |
| `resume()` | `active` | Unfreeze systems |
| `shutdown()` | `shutdown` | Remove listeners, destroy entities |

**Rule:** Any EventBus listener added in `create()` must be removed in `shutdown()`.
