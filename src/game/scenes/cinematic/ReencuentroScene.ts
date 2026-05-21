import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';

export class ReencuentroScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ReencuentroScene' });
  }

  create(): void {
    this.add
      .text(this.scale.width / 2, this.scale.height / 2, 'El Reencuentro', {
        fontSize: '40px',
        color: '#ffd89c',
      })
      .setOrigin(0.5);

    // Interactive decision — stub
    this.time.delayedCall(5000, () => {
      EventBus.emit('CINEMATIC_END', { nextScene: 'MainMenuScene' });
      this.scene.start('MainMenuScene');
    });
  }
}
