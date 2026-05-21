import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // No assets to load — minimal boot
  }

  create(): void {
    this.scene.start('PreloadScene');
  }
}
