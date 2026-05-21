import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';
import type { EmotionState, EmotionModifiers } from '@gtypes/game.types';
import type { Hiroshi } from '@entities/Hiroshi';

const EMOTION_MODIFIERS: Record<EmotionState, EmotionModifiers> = {
  calm:       { speedMultiplier: 1.0, jumpMultiplier: 1.0, abilityBlocked: false },
  fearful:    { speedMultiplier: 0.6, jumpMultiplier: 0.8, abilityBlocked: false },
  determined: { speedMultiplier: 1.2, jumpMultiplier: 1.1, abilityBlocked: false },
  exhausted:  { speedMultiplier: 0.5, jumpMultiplier: 0.7, abilityBlocked: true  },
};

export class EmotionSystem {
  private currentEmotion: EmotionState = 'calm';

  init(_scene: Phaser.Scene): void {
    this.currentEmotion = 'calm';
  }

  process(hiroshi: Hiroshi, _delta: number): void {
    // Exhaustion check based on health
    const health = hiroshi.getHealth();
    if (health < 25 && this.currentEmotion !== 'exhausted') {
      this.setEmotion('exhausted');
    }
  }

  setEmotion(next: EmotionState): void {
    if (this.currentEmotion === next) return;
    const prev = this.currentEmotion;
    this.currentEmotion = next;
    EventBus.emit('EMOTION_CHANGED', { from: prev, to: next });
  }

  getModifiers(): EmotionModifiers {
    return EMOTION_MODIFIERS[this.currentEmotion];
  }

  getCurrentEmotion(): EmotionState {
    return this.currentEmotion;
  }

  destroy(): void {
    this.currentEmotion = 'calm';
  }
}
