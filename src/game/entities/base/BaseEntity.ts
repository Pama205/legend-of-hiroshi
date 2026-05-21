import Phaser from 'phaser';

// ─────────────────────────────────────────────
// BaseEntity — abstract contract for all entities
// ─────────────────────────────────────────────

export abstract class BaseEntity {
  protected scene: Phaser.Scene;
  protected sprite!: Phaser.Physics.Arcade.Sprite;
  protected currentState: string = 'idle';

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  abstract init(x: number, y: number): void;
  abstract update(delta: number): void;
  abstract destroy(): void;

  getSprite(): Phaser.Physics.Arcade.Sprite {
    return this.sprite;
  }

  getPosition(): { x: number; y: number } {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  getCurrentState(): string {
    return this.currentState;
  }
}
