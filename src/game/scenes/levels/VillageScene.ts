import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';
import { Hiroshi } from '@entities/Hiroshi';
import { AbilitySystem } from '@systems/AbilitySystem';
import { EmotionSystem } from '@systems/EmotionSystem';
import { LoadoutSystem } from '@systems/LoadoutSystem';
import { CheckpointSystem } from '@systems/CheckpointSystem';
import { InputManager } from '@managers/InputManager';
import { AudioManager } from '@managers/AudioManager';
import { ASSET_KEYS } from '@config/assets.config';
import { LEVELS_CONFIG } from '@config/game.config';
import type { SceneInitData, AbilityId } from '@gtypes/game.types';

// ─────────────────────────────────────────────
// VillageScene — Level 1, World 1.
// Tutorial level: walk, jump, talk. No abilities.
// ─────────────────────────────────────────────

export class VillageScene extends Phaser.Scene {
  private hiroshi!: Hiroshi;
  private inputManager!: InputManager;
  private audioManager!: AudioManager;
  private abilitySystem!: AbilitySystem;
  private emotionSystem!: EmotionSystem;
  private loadoutSystem!: LoadoutSystem;
  private checkpointSystem!: CheckpointSystem;
  private initData!: SceneInitData;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;

  private readonly LEVEL_ID = 'village' as const;
  private readonly config = LEVELS_CONFIG[this.LEVEL_ID];

  constructor() {
    super({ key: 'VillageScene' });
  }

  init(data: SceneInitData): void {
    this.initData = data;
  }

  preload(): void {
    const levelId = this.LEVEL_ID;
    // Silently skip missing assets
    this.load.on('loaderror', (file: { key: string; src: string }) => {
      // eslint-disable-next-line no-console
      console.warn(`[VillageScene] Asset not found, skipping: ${file.src}`);
    });
    // Load level-exclusive assets
    for (const layer of [1, 2, 3, 4] as const) {
      this.load.image(ASSET_KEYS.BG(levelId, layer), `assets/backgrounds/${ASSET_KEYS.BG(levelId, layer)}.png`);
    }
    this.load.audio(ASSET_KEYS.AUDIO.MUSIC.VILLAGE, 'assets/audio/music/music-village.ogg');
  }

  create(): void {
    this.scene.launch('HUDScene');

    // World bounds: 3 screens wide
    this.physics.world.setBounds(0, 0, 3840, 720);

    // Parallax backgrounds
    for (const layer of [1, 2, 3, 4] as const) {
      const key = ASSET_KEYS.BG(this.LEVEL_ID, layer);
      if (this.textures.exists(key)) {
        this.add
          .image(0, 0, key)
          .setScrollFactor(layer * 0.2)
          .setOrigin(0, 0);
      }
    }

    // Platforms
    this.platforms = this.physics.add.staticGroup();

    // Ground — full world width
    const ground = this.add.rectangle(1920, 710, 3840, 40, 0x4a3728);
    this.physics.add.existing(ground, true);
    this.platforms.add(ground);

    // Floating platforms
    const platformData: [number, number, number][] = [
      [400,  550, 200],
      [700,  450, 160],
      [1050, 380, 200],
      [1400, 500, 180],
      [1750, 420, 200],
      [2100, 360, 160],
      [2450, 480, 200],
      [2800, 400, 180],
      [3200, 500, 200],
      [3600, 440, 160],
    ];
    for (const [px, py, pw] of platformData) {
      const plat = this.add.rectangle(px, py, pw, 20, 0x6b8e23);
      this.physics.add.existing(plat, true);
      this.platforms.add(plat);
    }

    // Level-end trigger zone (visual marker)
    this.add.rectangle(3780, 640, 40, 140, 0xffd89c, 0.6);
    this.add.text(3760, 560, 'META', { fontSize: '14px', color: '#ffd89c' }).setOrigin(0.5);

    // Systems
    this.abilitySystem = new AbilitySystem();
    this.abilitySystem.init(this);

    this.emotionSystem = new EmotionSystem();
    this.emotionSystem.init(this);

    this.loadoutSystem = new LoadoutSystem();
    this.loadoutSystem.init(this.initData.equippedAbilities.filter(Boolean) as AbilityId[]);

    this.checkpointSystem = new CheckpointSystem();
    this.checkpointSystem.init(this.LEVEL_ID, [
      { index: 0, x: 200, y: 500, reached: true },
      { index: 1, x: 800, y: 500, reached: false },
    ]);

    // Hiroshi
    this.hiroshi = new Hiroshi(this);
    this.hiroshi.init(200, 500);
    this.hiroshi.setEquippedAbilities(this.initData.equippedAbilities);
    this.physics.add.collider(this.hiroshi.getSprite(), this.platforms);

    // Camera follows Hiroshi across the world
    this.cameras.main.setBounds(0, 0, 3840, 720);
    this.cameras.main.startFollow(this.hiroshi.getSprite(), true, 0.1, 0.1);

    // HUD instructions (fixed to camera)
    this.add
      .text(20, 20, '← → Move   ↑ / Space  Jump', {
        fontSize: '16px',
        color: '#ffffff',
        backgroundColor: '#00000088',
        padding: { x: 8, y: 4 },
      })
      .setScrollFactor(0)
      .setDepth(100);

    // Managers
    this.inputManager = new InputManager();
    this.inputManager.init(this);

    this.audioManager = new AudioManager();
    this.audioManager.init(this);
    this.audioManager.playMusic(ASSET_KEYS.AUDIO.MUSIC.VILLAGE, 1000);

    this.registerListeners();
  }

  update(_time: number, delta: number): void {
    this.inputManager.poll();
    this.hiroshi.update(delta);
    this.emotionSystem.process(this.hiroshi, delta);
    this.hiroshi.setEmotionState(
      this.emotionSystem.getCurrentEmotion(),
      this.emotionSystem.getModifiers(),
    );
  }

  private registerListeners(): void {
    EventBus.on('INPUT_MOVE', ({ direction }) => {
      const sprite = this.hiroshi.getSprite();
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      if (direction === 'left') {
        body.setVelocityX(-this.hiroshi.getSpeed());
        sprite.setFlipX(true);
      } else if (direction === 'right') {
        body.setVelocityX(this.hiroshi.getSpeed());
        sprite.setFlipX(false);
      } else {
        body.setVelocityX(0);
      }
    }, this);

    EventBus.on('INPUT_JUMP', () => {
      const body = this.hiroshi.getSprite().body as Phaser.Physics.Arcade.Body;
      if (body.blocked.down) {
        body.setVelocityY(this.hiroshi.getJumpVelocity());
      }
    }, this);

    EventBus.on('INPUT_ABILITY_0', () => this.hiroshi.triggerAbility(0), this);
    EventBus.on('INPUT_ABILITY_1', () => this.hiroshi.triggerAbility(1), this);

    EventBus.on('ABILITY_TRIGGERED', ({ ability, slot }) => {
      this.abilitySystem.trigger(ability, this.hiroshi);
      void slot;
    }, this);

    EventBus.on('HIROSHI_DIED', () => {
      this.time.delayedCall(1500, () => {
        this.checkpointSystem.respawnHiroshi(this.hiroshi);
      });
    }, this);

    void this.config;
  }

  shutdown(): void {
    EventBus.off('INPUT_MOVE', undefined, this);
    EventBus.off('INPUT_JUMP', undefined, this);
    EventBus.off('INPUT_ABILITY_0', undefined, this);
    EventBus.off('INPUT_ABILITY_1', undefined, this);
    EventBus.off('ABILITY_TRIGGERED', undefined, this);
    EventBus.off('HIROSHI_DIED', undefined, this);

    this.abilitySystem.destroy();
    this.emotionSystem.destroy();
    this.loadoutSystem.destroy();
    this.checkpointSystem.destroy();
    this.inputManager.destroy();
    this.audioManager.destroy();
    this.hiroshi.destroy();
  }
}
