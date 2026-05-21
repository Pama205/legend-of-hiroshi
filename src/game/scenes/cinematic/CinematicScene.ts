import Phaser from 'phaser';
import type { CinematicManifest } from '@gtypes/game.types';

export class CinematicScene extends Phaser.Scene {
  private manifest!: CinematicManifest;

  constructor() {
    super({ key: 'CinematicScene' });
  }

  init(data: { manifest: CinematicManifest }): void {
    this.manifest = data.manifest;
  }

  create(): void {
    // Stub — CinematicManager drives this scene
    // Implementation: display clips sequentially, then transition
    this.add.text(20, 20, 'Cinematic — stub', { color: '#ffffff' });

    this.time.delayedCall(2000, () => {
      this.scene.start(this.manifest.nextScene, this.manifest.nextSceneData);
    });
  }
}
