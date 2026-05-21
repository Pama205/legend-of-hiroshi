# INPUT_SYSTEM.md

> Scope: Keyboard, touch, and HUD controls — normalization, priority, contracts.
> Load when working on player input or HUD button layout.

## InputManager Contract

**File:** `src/game/managers/InputManager.ts`

Normalizes all input sources (keyboard + touch) into a single stream of `INPUT_*` events on the `EventBus`. Game systems never read raw input.

```typescript
class InputManager {
  init(scene: Phaser.Scene): void;
  // Registers keyboard listeners + touch/HUD listeners
  // All output is EventBus.emit(INPUT_*)

  destroy(): void;
  // Removes all listeners
}
```

**Rule:** No entity or system imports Phaser keyboard/pointer APIs directly.

---

## Input Event Map

| Action | Keyboard | Touch (HUD button) | EventBus Event |
|--------|----------|--------------------|----------------|
| Move left | `ArrowLeft` / `A` | `btn-left` pressed | `INPUT_MOVE { direction: 'left' }` |
| Move right | `ArrowRight` / `D` | `btn-right` pressed | `INPUT_MOVE { direction: 'right' }` |
| Stop | key released | both released | `INPUT_MOVE { direction: 'none' }` |
| Jump | `Space` / `ArrowUp` / `W` | `btn-jump` tap | `INPUT_JUMP` |
| Ability slot 0 | `Z` / `J` | `btn-ability-0` tap | `INPUT_ABILITY_0` |
| Ability slot 1 | `X` / `K` | `btn-ability-1` tap | `INPUT_ABILITY_1` |
| Invoke Kiki | `C` / `L` | `btn-kiki` tap | `INPUT_KIKI` |
| Pause | `Escape` / `P` | `btn-pause` tap | `INPUT_PAUSE` |

---

## HUD Button Layout

```
┌─────────────────────────────────────────────────────┐
│                   GAME AREA                         │
│                                                     │
│  [PAUSE]                          [ABILITY-0]       │
│                                   [ABILITY-1]       │
│                                   [KIKI]            │
│                                                     │
│  [LEFT]  [RIGHT]                  [JUMP]            │
└─────────────────────────────────────────────────────┘
```

### Button IDs (HTML / Phaser DOM)

| Button | ID | Size (dp) | Position |
|--------|----|-----------|----------|
| Left | `btn-left` | 64×64 | Bottom-left |
| Right | `btn-right` | 64×64 | Bottom-left + 80px |
| Jump | `btn-jump` | 80×80 | Bottom-right |
| Ability 0 | `btn-ability-0` | 56×56 | Right side, above jump |
| Ability 1 | `btn-ability-1` | 56×56 | Right side, above ability-0 |
| Kiki | `btn-kiki` | 56×56 | Right side, above ability-1 |
| Pause | `btn-pause` | 44×44 | Top-left |

---

## Touch Input Rules

- All touch buttons use `pointerdown` / `pointerup` events, not `click`.
- `btn-left` and `btn-right` emit `INPUT_MOVE` on `pointerdown` and `INPUT_MOVE { direction: 'none' }` on `pointerup`.
- Multi-touch is supported — left/right and jump can fire simultaneously.
- Minimum tap target: **44×44 dp** (WCAG / mobile usability).
- All HUD buttons are rendered by `HUDScene`, not by individual level scenes.

---

## Input Priority

When conflicting inputs arrive in the same frame:

| Priority | Rule |
|----------|------|
| 1 (highest) | `INPUT_PAUSE` — always processed |
| 2 | `INPUT_JUMP` — processed if not in `dead` state |
| 3 | `INPUT_ABILITY_*` — processed if ability not on cooldown |
| 4 | `INPUT_KIKI` — processed if Kiki present and energy available |
| 5 (lowest) | `INPUT_MOVE` — always processed last |

---

## Keyboard vs Touch Equivalence

`InputManager` treats keyboard and touch as identical sources — the same `EventBus` events are emitted regardless of source. No system knows which input device was used.

---

## Dead Zones and Debounce

| Input | Debounce | Notes |
|-------|----------|-------|
| `INPUT_JUMP` | 150 ms | Prevents double-jump from rapid taps |
| `INPUT_ABILITY_*` | none | Cooldown handled by `AbilitySystem` |
| `INPUT_KIKI` | 200 ms | Prevents accidental double invocation |
| `INPUT_PAUSE` | 300 ms | Prevents toggle flicker |
