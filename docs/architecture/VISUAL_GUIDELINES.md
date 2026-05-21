# VISUAL_GUIDELINES.md

> Scope: Color palettes, lighting rules, shader constraints, style boundaries.
> Load when working on visuals, shaders, or scene aesthetics.

## Art Style

| Property | Value |
|----------|-------|
| Style | 2D illustrated, watercolor-digital, soft cartoon |
| Line art | Soft — no harsh outlines |
| Lighting | Glow-based, bloom-light, soft drop shadows |
| Shadows | Diffuse only — no hard shadows |
| References | Studio Ghibli · Ori and the Blind Forest · Journey |

---

## Color Palettes per World

### World 1 — Las Faldas de la Montaña

| Role | Hex |
|------|-----|
| Sky warm | `#F6C7A1` |
| Sunlight | `#FFD89C` |
| Foliage | `#56704A` |
| Cherry blossom | `#F3B5C5` |

### World 2 — Agua y Piedra

| Role | Hex |
|------|-----|
| Water surface | `#74B7D3` |
| Stone mid | `#6E6A6A` |
| Mist/fog | `#C8D7E1` |

### World 3 — Ascenso Oscuro

| Role | Hex |
|------|-----|
| Night sky | `#24303A` |
| Forest glow | `#FFD978` |
| Deep shadow | `#324537` |

### World 4 — Cumbre Sangrada

| Role | Hex |
|------|-----|
| Volcanic rock | `#8B4A3A` |
| Deep cave | `#3A3230` |
| Embers/gold | `#E3B56D` |

---

## Lighting Rules

| Rule | Detail |
|------|--------|
| Glow radius | Hiroshi: 180px. Kiki illuminating: 300px |
| Bloom intensity | Max 0.4 — never overexposed |
| Dark zones | Ambient light drops to 15% visibility (DarkForestScene, DragonCaveScene) |
| Fear zones | Desaturation filter +30% when `EmotionState === 'fearful'` |
| Maternal Shield | Cyan-tinted glow around Hiroshi, radius 100px, 0.6 opacity |
| Kiki presence | Soft warm-yellow particle glow always visible when invoked |

---

## Parallax Layers

Every level scene uses exactly 4 background layers:

| Layer | Scroll Factor | Content |
|-------|--------------|---------|
| 1 (farthest) | 0.1 | Sky, distant mountains |
| 2 | 0.3 | Mid-ground scenery |
| 3 | 0.6 | Near-ground details |
| 4 (closest) | 0.9 | Foreground elements (non-collidable) |

```typescript
// In scene.create():
this.add.image(0, 0, `${levelId}-bg-layer-1`).setScrollFactor(0.1).setOrigin(0, 0);
this.add.image(0, 0, `${levelId}-bg-layer-2`).setScrollFactor(0.3).setOrigin(0, 0);
this.add.image(0, 0, `${levelId}-bg-layer-3`).setScrollFactor(0.6).setOrigin(0, 0);
this.add.image(0, 0, `${levelId}-bg-layer-4`).setScrollFactor(0.9).setOrigin(0, 0);
```

---

## UI Style

| Property | Value |
|----------|-------|
| Font | Rounded, soft — no serif |
| Button style | Semi-transparent (40% opacity), no hard borders |
| HUD opacity | 70% — must not obstruct gameplay |
| Icon style | Flat with soft glow, matches world palette |
| Color feedback | Green = safe, amber = caution, red = danger |
| Max HUD elements visible at once | 6 (left, right, jump, ability-0, ability-1, kiki) |

---

## Character Visual Rules

**Hiroshi:**
- Scale: 2× spritesheet resolution in-game
- Flip sprite horizontally to face direction — no separate left/right sheets
- No outline shader — soft edge only

**Kiki:**
- Scale: 2× spritesheet resolution
- Particle emitter always active when `isInvoked` — warm yellow, low density
- Trail of 3–5 particles on movement

---

## Forbidden

- No photorealistic textures
- No hard-edged geometric UI (flat design era)
- No pure black (`#000000`) — use deep navy or dark olive instead
- No white UI text without soft drop shadow
- No particle effects above 80 particles per emitter (performance budget)
- No per-pixel shaders on moving sprites (GPU budget — mobile target)
