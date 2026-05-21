import Phaser from 'phaser';
import { ASSET_KEYS } from '@config/assets.config';

// ─────────────────────────────────────────────
// PreloadScene — loads ALL shared assets.
// Level-exclusive assets loaded in their scene.
// ─────────────────────────────────────────────

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload(): void {
    this.showLoadingBar();
    // Silently ignore missing assets — placeholders may not yet exist
    this.load.on('loaderror', (file: { key: string; src: string }) => {
      // eslint-disable-next-line no-console
      console.warn(`[PreloadScene] Asset not found, skipping: ${file.src}`);
    });
    this.loadSharedAssets();
  }

  create(): void {
    this.scene.start('MainMenuScene');
  }

  private showLoadingBar(): void {
    const { width, height } = this.scale;
    const bar = this.add.graphics();
    const box = this.add.graphics();

    box.fillStyle(0x222222, 0.8);
    box.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

    this.load.on('progress', (value: number) => {
      bar.clear();
      bar.fillStyle(0xffd89c, 1);
      bar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
    });

    this.load.on('complete', () => {
      bar.destroy();
      box.destroy();
    });
  }

  private loadSharedAssets(): void {
    // Spritesheets (frame sizes defined per asset in ASSET_PIPELINE.md)
    this.load.spritesheet(ASSET_KEYS.HIROSHI_SHEET, 'assets/sprites/hiroshi/hiroshi-idle-01.png', {
      frameWidth: 48,
      frameHeight: 48,
    });
    this.load.spritesheet(ASSET_KEYS.KIKI_SHEET, 'assets/sprites/kiki/kiki-idle-01.png', {
      frameWidth: 32,
      frameHeight: 32,
    });

    // UI buttons
    Object.values(ASSET_KEYS.HUD).forEach((key) => {
      this.load.image(key, `assets/ui/${key}.png`);
    });

    // SFX — all shared sounds loaded here
    const sfx = ASSET_KEYS.AUDIO.SFX;
    Object.values(sfx).forEach((key) => {
      this.load.audio(key, `assets/audio/sfx/${key}.ogg`);
    });

    // Menu music
    this.load.audio(ASSET_KEYS.AUDIO.MUSIC.MENU, 'assets/audio/music/music-menu.ogg');
  }
}
