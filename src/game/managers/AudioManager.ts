import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';
import { ASSET_KEYS } from '@config/assets.config';
import type { EmotionState } from '@gtypes/game.types';

export class AudioManager {
  private scene!: Phaser.Scene;
  private currentMusic: Phaser.Sound.BaseSound | null = null;
  private musicVolume: number = 0.5;
  private sfxVolume: number = 0.8;

  init(scene: Phaser.Scene): void {
    this.scene = scene;
    this.registerListeners();
  }

  playMusic(key: string, fadeInMs: number = 0): void {
    if (this.currentMusic?.key === key) return;
    if (!this.scene.cache.audio.exists(key)) return;
    this.stopMusic(fadeInMs > 0 ? fadeInMs / 2 : 0);
    this.currentMusic = this.scene.sound.add(key, { loop: true, volume: this.musicVolume });
    this.currentMusic.play();
  }

  stopMusic(_fadeOutMs: number = 0): void {
    if (!this.currentMusic) return;
    this.currentMusic.stop();
    this.currentMusic.destroy();
    this.currentMusic = null;
  }

  playSFX(key: string): void {
    if (!this.scene.cache.audio.exists(key)) return;
    this.scene.sound.play(key, { volume: this.sfxVolume });
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = Phaser.Math.Clamp(volume, 0, 1);
    if (this.currentMusic instanceof Phaser.Sound.WebAudioSound) {
      this.currentMusic.setVolume(this.musicVolume);
    }
  }

  setSFXVolume(volume: number): void {
    this.sfxVolume = Phaser.Math.Clamp(volume, 0, 1);
  }

  private registerListeners(): void {
    const sfx = ASSET_KEYS.AUDIO.SFX;

    EventBus.on('HIROSHI_DIED', () => {
      this.stopMusic(500);
      this.playSFX(sfx.HIROSHI_DIE);
    }, this);

    EventBus.on('HIROSHI_DAMAGED', () => this.playSFX(sfx.HIROSHI_HURT), this);
    EventBus.on('HIROSHI_LANDED', () => this.playSFX(sfx.HIROSHI_LAND), this);
    EventBus.on('CHECKPOINT_REACHED', () => this.playSFX(sfx.CHECKPOINT), this);
    EventBus.on('LEVEL_COMPLETE', () => {
      this.stopMusic(1000);
      this.playSFX(sfx.LEVEL_COMPLETE);
    }, this);
    EventBus.on('ABILITY_UNLOCKED', () => this.playSFX(sfx.ABILITY_UNLOCK), this);
    EventBus.on('KIKI_INVOKED', () => this.playSFX(sfx.KIKI_SUMMON), this);
    EventBus.on('KIKI_DISMISSED', () => this.playSFX(sfx.KIKI_DISMISS), this);
    EventBus.on('KIKI_ENERGY_DEPLETED', () => this.playSFX(sfx.KIKI_EXHAUSTED), this);

    EventBus.on('ABILITY_TRIGGERED', ({ ability }) => {
      if (ability === 'wind-dash') this.playSFX(sfx.WIND_DASH);
      if (ability === 'maternal-shield') this.playSFX(sfx.SHIELD_ACTIVATE);
    }, this);

    EventBus.on('EMOTION_CHANGED', ({ to }: { to: EmotionState }) => {
      // Emotion audio layer logic (stub — extend when audio assets are ready)
      void to;
    }, this);

    EventBus.on('ENTITY_STATE_CHANGED', ({ entity, to }) => {
      if (entity !== 'hiroshi') return;
      if (to === 'jump') this.playSFX(sfx.HIROSHI_JUMP);
    }, this);
  }

  destroy(): void {
    EventBus.off('HIROSHI_DIED', undefined, this);
    EventBus.off('HIROSHI_DAMAGED', undefined, this);
    EventBus.off('HIROSHI_LANDED', undefined, this);
    EventBus.off('CHECKPOINT_REACHED', undefined, this);
    EventBus.off('LEVEL_COMPLETE', undefined, this);
    EventBus.off('ABILITY_UNLOCKED', undefined, this);
    EventBus.off('KIKI_INVOKED', undefined, this);
    EventBus.off('KIKI_DISMISSED', undefined, this);
    EventBus.off('KIKI_ENERGY_DEPLETED', undefined, this);
    EventBus.off('ABILITY_TRIGGERED', undefined, this);
    EventBus.off('EMOTION_CHANGED', undefined, this);
    EventBus.off('ENTITY_STATE_CHANGED', undefined, this);
    this.stopMusic();
  }
}
