# AUDIO_GUIDELINES.md

> Scope: Audio layers, event-driven playback, AudioManager contract, asset naming.
> Load when implementing or modifying any sound behavior.

## AudioManager Contract

**File:** `src/game/managers/AudioManager.ts`

Listens to `EventBus` events and triggers audio. Scenes and systems never call Phaser audio APIs directly.

```typescript
class AudioManager {
  init(scene: Phaser.Scene): void;
  // Registers all EventBus listeners for audio triggers

  playMusic(key: string, fadeInMs?: number): void;
  stopMusic(fadeOutMs?: number): void;
  playSFX(key: string): void;

  setMusicVolume(volume: number): void;   // 0.0 – 1.0
  setSFXVolume(volume: number): void;

  destroy(): void;
}
```

**Rule:** Only `AudioManager` calls `this.scene.sound.*`. All other code emits events.

---

## Audio Layers

| Layer | Type | Volume | Notes |
|-------|------|--------|-------|
| Ambient music | Looping BGM | 0.5 | One per level, crossfaded on scene change |
| Emotion layer | Looping variation | 0.3 | Added/removed based on `EmotionState` |
| SFX | One-shot | 0.8 | All gameplay sounds |
| UI SFX | One-shot | 0.6 | Menu clicks, HUD feedback |
| Cinematic music | Looping BGM | 0.7 | Overrides level music during cinematics |

---

## Event → Audio Map

| EventBus Event | Audio Action |
|----------------|-------------|
| `LEVEL_COMPLETE` | Stop level music (fade 1s), play `sfx-level-complete` |
| `CHECKPOINT_REACHED` | Play `sfx-checkpoint` |
| `HIROSHI_DIED` | Stop music (fade 0.5s), play `sfx-hiroshi-die` |
| `HIROSHI_DAMAGED` | Play `sfx-hiroshi-hurt` |
| `HIROSHI_LANDED` | Play `sfx-hiroshi-land` |
| `ABILITY_TRIGGERED { ability: 'wind-dash' }` | Play `sfx-wind-dash` |
| `ABILITY_TRIGGERED { ability: 'maternal-shield' }` | Play `sfx-shield-activate` |
| `KIKI_INVOKED` | Play `sfx-kiki-summon` |
| `KIKI_DISMISSED` | Play `sfx-kiki-dismiss` |
| `KIKI_ENERGY_DEPLETED` | Play `sfx-kiki-exhausted` |
| `EMOTION_CHANGED { to: 'fearful' }` | Fade in emotion layer `music-fear-layer` |
| `EMOTION_CHANGED { to: 'calm' }` | Fade out emotion layer |
| `CINEMATIC_START` | Crossfade to `music-cinematic` |
| `CINEMATIC_END` | Crossfade back to level music |
| `ENTITY_STATE_CHANGED { entity: 'hiroshi', to: 'jump' }` | Play `sfx-hiroshi-jump` |
| `ENTITY_STATE_CHANGED { entity: 'hiroshi', to: 'run' }` | Play `sfx-hiroshi-footstep` loop |
| `ENTITY_STATE_CHANGED { entity: 'hiroshi', to: 'idle' }` | Stop footstep loop |

---

## Music per Level

| Level | Music key |
|-------|-----------|
| MainMenu | `music-menu` |
| VillageScene | `music-village` |
| CherryRoadScene | `music-cherry-road` |
| StoneRiverScene | `music-stone-river` |
| FoggyCliffScene | `music-foggy-cliff` |
| DarkForestScene | `music-dark-forest` |
| WhisperRuinsScene | `music-whisper-ruins` |
| LavaPathScene | `music-lava-path` |
| DragonCaveScene | `music-dragon-cave` |
| ReencuentroScene | `music-reencuentro` |

---

## SFX Registry

| Key | Trigger |
|-----|---------|
| `sfx-hiroshi-jump` | Hiroshi jumps |
| `sfx-hiroshi-land` | Hiroshi lands |
| `sfx-hiroshi-hurt` | Hiroshi takes damage |
| `sfx-hiroshi-die` | Hiroshi dies |
| `sfx-hiroshi-footstep` | Hiroshi running (loop) |
| `sfx-wind-dash` | Wind Dash activated |
| `sfx-shield-activate` | Maternal Shield activated |
| `sfx-shield-expire` | Maternal Shield ends |
| `sfx-kiki-summon` | Kiki invoked |
| `sfx-kiki-dismiss` | Kiki dismissed |
| `sfx-kiki-exhausted` | Kiki energy depleted |
| `sfx-checkpoint` | Checkpoint reached |
| `sfx-level-complete` | Level completed |
| `sfx-ability-unlock` | New ability unlocked (cinematic) |
| `sfx-gem-collect` | Gem collected |
| `sfx-ui-select` | Menu/HUD button tap |

---

## Style Guidelines

- All music: shakuhachi flute · piano · ambient strings (Japanese-inspired)
- Fear/suspense layers: low drones, dissonant strings
- Kiki sounds: bright, chime-like, magical
- No percussion in ambient music — rhythm only in action moments
- All SFX must feel soft and non-harsh — child-friendly target audience
