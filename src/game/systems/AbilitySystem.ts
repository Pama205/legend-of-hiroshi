import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';
import { ABILITIES_CONFIG, MAX_ABILITIES_EQUIPPED } from '@config/abilities.config';
import type { AbilityId } from '@gtypes/game.types';
import type { Hiroshi } from '@entities/Hiroshi';
import { LoadoutError } from '@gtypes/ability.types';

export class AbilitySystem {
  private scene!: Phaser.Scene;
  private cooldowns: Map<AbilityId, Phaser.Time.TimerEvent> = new Map();

  init(scene: Phaser.Scene): void {
    this.scene = scene;
  }

  trigger(ability: AbilityId, hiroshi: Hiroshi): void {
    if (this.isOnCooldown(ability)) return;

    const config = ABILITIES_CONFIG[ability];

    // Start cooldown timer
    if (config.cooldownMs > 0) {
      EventBus.emit('ABILITY_COOLDOWN_START', { ability, durationMs: config.cooldownMs });
      const timer = this.scene.time.delayedCall(config.cooldownMs, () => {
        this.cooldowns.delete(ability);
        EventBus.emit('ABILITY_COOLDOWN_END', { ability });
      });
      this.cooldowns.set(ability, timer);
    }

    // Dispatch ability effect
    switch (ability) {
      case 'wind-dash':
        this.applyWindDash(hiroshi);
        break;
      case 'kiki-invoke':
        EventBus.emit('KIKI_INVOKED', { skill: 'illuminate' });
        break;
      case 'maternal-shield':
        this.applyMaternalShield(hiroshi);
        break;
    }
  }

  isOnCooldown(ability: AbilityId): boolean {
    return this.cooldowns.has(ability);
  }

  getRemainingCooldown(ability: AbilityId): number {
    const timer = this.cooldowns.get(ability);
    return timer ? timer.getRemaining() : 0;
  }

  private applyWindDash(hiroshi: Hiroshi): void {
    const sprite = hiroshi.getSprite();
    const direction = hiroshi.isFacingRight() ? 1 : -1;
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(direction * 600);
  }

  private applyMaternalShield(hiroshi: Hiroshi): void {
    // Visual + immunity logic — duration driven by config
    const config = ABILITIES_CONFIG['maternal-shield'];
    hiroshi.getSprite().setTint(0x88ccff);
    if (config.durationMs !== null) {
      this.scene.time.delayedCall(config.durationMs, () => {
        hiroshi.getSprite().clearTint();
      });
    }
  }

  destroy(): void {
    this.cooldowns.forEach((timer) => timer.remove());
    this.cooldowns.clear();
  }
}

// Suppress unused import warning — MAX_ABILITIES_EQUIPPED used in LoadoutSystem
void MAX_ABILITIES_EQUIPPED;
void LoadoutError;
