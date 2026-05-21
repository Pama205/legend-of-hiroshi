import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';

// ─────────────────────────────────────────────
// HUDScene — UI overlay, runs in parallel with
// all level scenes. Never restarted between levels.
// ─────────────────────────────────────────────

export class HUDScene extends Phaser.Scene {
  private healthBar!: Phaser.GameObjects.Graphics;
  private kikiEnergyBar!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'HUDScene' });
  }

  create(): void {
    this.createHealthBar();
    this.createKikiEnergyBar();
    this.registerListeners();
  }

  private createHealthBar(): void {
    this.healthBar = this.add.graphics();
    this.drawHealthBar(100);
  }

  private createKikiEnergyBar(): void {
    this.kikiEnergyBar = this.add.graphics();
    this.drawKikiEnergyBar(100);
  }

  private drawHealthBar(value: number): void {
    this.healthBar.clear();
    this.healthBar.fillStyle(0x333333, 0.7);
    this.healthBar.fillRect(20, 20, 200, 16);
    this.healthBar.fillStyle(0xff4444, 1);
    this.healthBar.fillRect(20, 20, 200 * (value / 100), 16);
  }

  private drawKikiEnergyBar(value: number): void {
    this.kikiEnergyBar.clear();
    this.kikiEnergyBar.fillStyle(0x333333, 0.7);
    this.kikiEnergyBar.fillRect(20, 44, 200, 12);
    this.kikiEnergyBar.fillStyle(0xffd89c, 1);
    this.kikiEnergyBar.fillRect(20, 44, 200 * (value / 100), 12);
  }

  private registerListeners(): void {
    EventBus.on('HIROSHI_DAMAGED', ({ remainingHealth }) => {
      this.drawHealthBar(remainingHealth);
    }, this);

    EventBus.on('KIKI_ENERGY_CHANGED', ({ current, max }) => {
      this.drawKikiEnergyBar((current / max) * 100);
    }, this);
  }

  shutdown(): void {
    EventBus.off('HIROSHI_DAMAGED', undefined, this);
    EventBus.off('KIKI_ENERGY_CHANGED', undefined, this);
  }
}
