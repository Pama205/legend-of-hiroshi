# PERFORMANCE.md

> Scope: CPU/GPU budgets, optimization rules, profiling targets, forbidden patterns.
> Load when optimizing, profiling, or reviewing performance-sensitive code.

## Performance Targets

| Metric | Target | Hard Limit |
|--------|--------|-----------|
| Frame rate | 60 FPS | ≥ 50 FPS always |
| JS frame budget | < 10 ms | 16.6 ms |
| Draw calls per frame | < 50 | 80 |
| Active game objects | < 200 | 300 |
| Active particles | < 80 total | 120 |
| Texture memory | < 64 MB | 96 MB |
| Audio memory | < 20 MB | — |
| Initial load time | < 4 s on 4G | — |

---

## Phaser Optimization Rules

| Rule | Rationale |
|------|-----------|
| Use `StaticGroup` for all non-moving platforms | Skips physics update per frame |
| Use `setActive(false)` + `setVisible(false)` instead of `destroy()` for pooled objects | Avoids GC pressure |
| Use Phaser object pools for projectiles and particles | Reduces allocations |
| Camera culling is enabled by default — do NOT disable it | Skips rendering off-screen objects |
| Max tilemap size: 4096×720 px | Larger tilemaps cause texture atlas overflow on mobile |
| Use `group.getFirstDead()` pattern for object pools | Standard Phaser pool pattern |
| Call `texture.destroy()` in `shutdown()` for level-exclusive textures | Prevents VRAM leak |

---

## TypeScript / JS Rules

| Rule | Rationale |
|------|-----------|
| No `new` allocations inside `update()` | Triggers GC mid-frame |
| Cache `EventBus.emit` results — never re-emit same state if value unchanged | Reduces listener call overhead |
| No `Array.find()` or `Array.filter()` in hot paths (`update()`) | Use indexed maps instead |
| Use `Phaser.Math.Linear` for smooth lerp — do NOT use custom lerp | Optimized native call |
| Batch `setTint()` calls — apply once on state change, not every frame | Reduces draw call state changes |

---

## Asset Budget

| Asset type | Max size per file | Total budget |
|------------|------------------|--------------|
| Spritesheet (PNG) | 512×512 px | 4 sheets total in VRAM |
| Background layer (PNG) | 1280×720 px | 4 per level, unload previous level |
| Tileset (PNG) | 512×512 px | 1 per level |
| Music (OGG) | 3 MB | Streamed, not fully in memory |
| SFX (OGG) | 100 KB each | All loaded in PreloadScene |

---

## Scene Transition Performance

- Unload previous level textures in `shutdown()` using `this.textures.remove(key)`.
- Load next level textures in a loading screen with progress bar — never block the main thread.
- `HUDScene` persists across level transitions — do NOT restart it.

---

## Particle Systems

| System | Max particles | Pool size |
|--------|-------------|-----------|
| Kiki glow trail | 20 | 30 |
| Kiki skill effect | 40 | 50 |
| Maternal Shield aura | 15 | 20 |
| Level completion burst | 60 | 60 |

**Rule:** All particle emitters are stopped and returned to pool in scene `shutdown()`.

---

## Profiling

```typescript
// Development-only profiling — never in production
if (import.meta.env.DEV) {
  this.game.renderer.on('postrender', () => {
    Logger.debug(`drawCalls: ${(this.game.renderer as WebGLRenderer).drawingBufferWidth}`);
  });
}
```

Use Phaser's built-in FPS display (`this.game.config.fps.showDebug = true`) during development only.

---

## Forbidden Patterns

- No `setInterval` or `setTimeout` in game code — use Phaser `this.time.addEvent`.
- No DOM manipulation inside game scenes.
- No synchronous `fetch` or `XMLHttpRequest`.
- No `console.log` in production — use `Logger.debug()` guarded by `import.meta.env.DEV`.
- No per-frame Supabase calls — all saves are event-driven and debounced.
