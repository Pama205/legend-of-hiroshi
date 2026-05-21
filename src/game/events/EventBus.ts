import Phaser from 'phaser';
import type {
  AbilityId,
  CinematicManifest,
  EmotionState,
  KikiSkillId,
  LevelCompleteData,
  LevelId,
  SceneInitData,
} from '@gtypes/game.types';

// ─────────────────────────────────────────────
// Canonical event payload map
// Every event in the game MUST be declared here.
// Adding an event: 1) declare payload, 2) add to GameEvents.
// ─────────────────────────────────────────────

export interface GameEvents {
  // Input
  INPUT_MOVE: { direction: 'left' | 'right' | 'none' };
  INPUT_JUMP: undefined;
  INPUT_ABILITY_0: undefined;
  INPUT_ABILITY_1: undefined;
  INPUT_KIKI: undefined;
  INPUT_PAUSE: undefined;

  // Hiroshi
  HIROSHI_DIED: undefined;
  HIROSHI_DAMAGED: { amount: number; remainingHealth: number };
  HIROSHI_HEALED: { amount: number };
  HIROSHI_LANDED: undefined;
  ENTITY_STATE_CHANGED: { entity: 'hiroshi' | 'kiki'; from: string; to: string };

  // Abilities
  ABILITY_TRIGGERED: { ability: AbilityId; slot: 0 | 1 };
  ABILITY_COOLDOWN_START: { ability: AbilityId; durationMs: number };
  ABILITY_COOLDOWN_END: { ability: AbilityId };
  ABILITY_UNLOCKED: { ability: AbilityId };
  ABILITY_EQUIPPED: { ability: AbilityId; slot: 0 | 1 };
  ABILITY_UNEQUIPPED: { slot: 0 | 1 };

  // Kiki
  KIKI_INVOKED: { skill: KikiSkillId };
  KIKI_DISMISSED: undefined;
  KIKI_ENERGY_CHANGED: { current: number; max: 100 };
  KIKI_SKILL_COMPLETE: { skill: KikiSkillId };
  KIKI_ENERGY_DEPLETED: undefined;

  // Emotion
  EMOTION_CHANGED: { from: EmotionState; to: EmotionState };

  // Level / Scene
  LEVEL_COMPLETE: LevelCompleteData;
  LEVEL_FAILED: { levelId: LevelId };
  CHECKPOINT_REACHED: { index: number; levelId: LevelId };
  CINEMATIC_START: { manifest: CinematicManifest };
  CINEMATIC_END: { nextScene: string; data?: SceneInitData };

  // Save
  SAVE_SYNC_START: undefined;
  SAVE_SYNC_COMPLETE: undefined;
  SAVE_SYNC_FAILED: { error: string };
}

export type GameEventKey = keyof GameEvents;

// ─────────────────────────────────────────────
// Typed EventBus — wraps Phaser.Events.EventEmitter
// Usage:
//   EventBus.emit('INPUT_JUMP', undefined);
//   EventBus.on('HIROSHI_DIED', () => { ... }, this);
//   EventBus.off('HIROSHI_DIED', handler, this);
// ─────────────────────────────────────────────

class TypedEventBus extends Phaser.Events.EventEmitter {
  emit<K extends GameEventKey>(event: K, data: GameEvents[K]): boolean {
    return super.emit(event, data);
  }

  on<K extends GameEventKey>(
    event: K,
    fn: (data: GameEvents[K]) => void,
    context?: unknown,
  ): this {
    return super.on(event, fn, context);
  }

  once<K extends GameEventKey>(
    event: K,
    fn: (data: GameEvents[K]) => void,
    context?: unknown,
  ): this {
    return super.once(event, fn, context);
  }

  off<K extends GameEventKey>(
    event: K,
    fn?: (data: GameEvents[K]) => void,
    context?: unknown,
  ): this {
    return super.off(event, fn, context);
  }
}

// Singleton instance — import this everywhere
export const EventBus = new TypedEventBus();
