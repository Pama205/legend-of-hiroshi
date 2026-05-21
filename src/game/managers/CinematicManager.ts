import Phaser from 'phaser';
import type { CinematicManifest } from '@gtypes/game.types';
import { EventBus } from '@events/EventBus';

export class CinematicManager {
  private scene!: Phaser.Scene;

  init(scene: Phaser.Scene): void {
    this.scene = scene;
  }

  play(manifest: CinematicManifest): void {
    EventBus.emit('CINEMATIC_START', { manifest });
    this.scene.scene.start('CinematicScene', { manifest });
  }

  destroy(): void {
    void this.scene;
  }
}
