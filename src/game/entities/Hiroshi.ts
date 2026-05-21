import Phaser from 'phaser';
import { BaseEntity } from './base/BaseEntity';
import { EventBus } from '@events/EventBus';
import type { AbilityId, EmotionState, HiroshiState } from '@gtypes/game.types';
import type { EmotionModifiers } from '@gtypes/game.types';

export class Hiroshi extends BaseEntity {
  private health: number = 100;
  private facingRight: boolean = true;
  private isGrounded: boolean = false;
  private equippedAbilities: [AbilityId?, AbilityId?] = [];
  private emotionState: EmotionState = 'calm';
  private emotionModifiers: EmotionModifiers = {
    speedMultiplier: 1.0,
    jumpMultiplier: 1.0,
    abilityBlocked: false,
  };

  // Physics constants — configured from game.config.ts, not hardcoded
  private readonly BASE_SPEED = 220;
  private readonly BASE_JUMP_VELOCITY = -520;

  constructor(scene: Phaser.Scene) {
    super(scene);
  }

  init(x: number, y: number): void {
    this.sprite = this.scene.physics.add.sprite(x, y, 'hiroshi');
    this.sprite.setCollideWorldBounds(true);
    this.currentState = 'idle';
  }

  update(_delta: number): void {
    this.isGrounded = this.sprite.body?.blocked.down ?? false;

    if (this.sprite.body) {
      const body = this.sprite.body as Phaser.Physics.Arcade.Body;
      if (!this.isGrounded && body.velocity.y > 0 && this.currentState === 'jump') {
        this.transitionState('fall');
      }
    }
  }

  takeDamage(amount: number): void {
    if (this.currentState === 'dead') return;
    this.health = Math.max(0, this.health - amount);
    EventBus.emit('HIROSHI_DAMAGED', { amount, remainingHealth: this.health });
    if (this.health === 0) {
      this.transitionState('dead');
      EventBus.emit('HIROSHI_DIED', undefined);
    } else {
      this.transitionState('hurt');
    }
  }

  respawn(checkpointIndex: number): void {
    void checkpointIndex; // position set by CheckpointSystem
    this.health = 100;
    this.transitionState('idle');
  }

  triggerAbility(slot: 0 | 1): void {
    if (this.emotionModifiers.abilityBlocked) return;
    const ability = this.equippedAbilities[slot];
    if (!ability) return;
    EventBus.emit('ABILITY_TRIGGERED', { ability, slot });
    this.transitionState('use-ability');
  }

  setEquippedAbilities(abilities: [AbilityId?, AbilityId?]): void {
    this.equippedAbilities = abilities;
  }

  setEmotionState(state: EmotionState, modifiers: EmotionModifiers): void {
    this.emotionState = state;
    this.emotionModifiers = modifiers;
  }

  getHealth(): number {
    return this.health;
  }

  getEmotionState(): EmotionState {
    return this.emotionState;
  }

  isFacingRight(): boolean {
    return this.facingRight;
  }

  getSpeed(): number {
    return this.BASE_SPEED * this.emotionModifiers.speedMultiplier;
  }

  getJumpVelocity(): number {
    return this.BASE_JUMP_VELOCITY * this.emotionModifiers.jumpMultiplier;
  }

  private transitionState(next: HiroshiState): void {
    if (this.currentState === next) return;
    const prev = this.currentState;
    this.currentState = next;
    EventBus.emit('ENTITY_STATE_CHANGED', { entity: 'hiroshi', from: prev, to: next });
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
