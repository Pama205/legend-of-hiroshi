import Phaser from 'phaser';
import { BaseEntity } from './base/BaseEntity';
import { EventBus } from '@events/EventBus';
import type { KikiSkillId, KikiState } from '@gtypes/game.types';

export class Kiki extends BaseEntity {
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene) {
    super(scene);
    this.currentState = 'dormant' satisfies KikiState;
  }

  init(x: number, y: number): void {
    this.sprite = this.scene.physics.add.sprite(x, y, 'kiki');
    this.sprite.setVisible(false);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body | null;
    if (body) body.allowGravity = false;
    this.currentState = 'idle-follow' satisfies KikiState;
    this.sprite.setVisible(true);
  }

  update(_delta: number): void {
    // Movement driven by KikiCompanionSystem — nothing here
  }

  playSkillAnimation(skill: KikiSkillId): void {
    // Trigger animation, then emit completion
    this.scene.time.delayedCall(800, () => {
      EventBus.emit('KIKI_SKILL_COMPLETE', { skill });
    });
  }

  setVisible(visible: boolean): void {
    this.sprite.setVisible(visible);
    if (this.particles) {
      if (visible) {
        this.particles.start();
      } else {
        this.particles.stop();
      }
    }
  }

  getKikiState(): KikiState {
    return this.currentState as KikiState;
  }

  destroy(): void {
    if (this.particles) this.particles.destroy();
    this.sprite.destroy();
  }
}
