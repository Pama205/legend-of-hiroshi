import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';
import { AudioManager } from '@managers/AudioManager';
import { ASSET_KEYS } from '@config/assets.config';

export class MainMenuScene extends Phaser.Scene {
  private audioManager!: AudioManager;

  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create(): void {
    this.audioManager = new AudioManager();
    this.audioManager.init(this);
    this.audioManager.playMusic(ASSET_KEYS.AUDIO.MUSIC.MENU, 1000);

    this.add
      .text(this.scale.width / 2, this.scale.height / 2 - 60, 'La Leyenda de Hiroshi', {
        fontSize: '48px',
        color: '#ffd89c',
      })
      .setOrigin(0.5);

    const startBtn = this.add
      .text(this.scale.width / 2, this.scale.height / 2 + 40, 'Comenzar', {
        fontSize: '28px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    startBtn.on('pointerdown', () => {
      EventBus.emit('SAVE_SYNC_START', undefined);
      this.scene.start('VillageScene', {
        levelId: 'village',
        equippedAbilities: [],
        checkpointIndex: 0,
      });
    });
  }

  shutdown(): void {
    this.audioManager.destroy();
  }
}
