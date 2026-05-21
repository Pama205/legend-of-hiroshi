import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';

// ─────────────────────────────────────────────
// InputManager — normalizes keyboard + touch
// into EventBus events. No game logic here.
// ─────────────────────────────────────────────

export class InputManager {
  private scene!: Phaser.Scene;
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    left2: Phaser.Input.Keyboard.Key;
    right2: Phaser.Input.Keyboard.Key;
    jump: Phaser.Input.Keyboard.Key;
    jumpAlt: Phaser.Input.Keyboard.Key;
    jumpAlt2: Phaser.Input.Keyboard.Key;
    ability0: Phaser.Input.Keyboard.Key;
    ability1: Phaser.Input.Keyboard.Key;
    kiki: Phaser.Input.Keyboard.Key;
    pause: Phaser.Input.Keyboard.Key;
  };

  // Debounce timestamps
  private lastJumpTime: number = 0;
  private lastKikiTime: number = 0;
  private lastPauseTime: number = 0;

  private readonly JUMP_DEBOUNCE_MS = 150;
  private readonly KIKI_DEBOUNCE_MS = 200;
  private readonly PAUSE_DEBOUNCE_MS = 300;

  init(scene: Phaser.Scene): void {
    this.scene = scene;
    const kb = scene.input.keyboard!;

    this.keys = {
      left:     kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right:    kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      left2:    kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right2:   kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      jump:     kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      jumpAlt:  kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      jumpAlt2: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      ability0: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      ability1: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      kiki:     kb.addKey(Phaser.Input.Keyboard.KeyCodes.C),
      pause:    kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
    };
  }

  // Called every frame from scene.update()
  poll(): void {
    const now = this.scene.time.now;

    // Movement — continuous
    if (this.keys.left.isDown || this.keys.left2.isDown) {
      EventBus.emit('INPUT_MOVE', { direction: 'left' });
    } else if (this.keys.right.isDown || this.keys.right2.isDown) {
      EventBus.emit('INPUT_MOVE', { direction: 'right' });
    } else {
      EventBus.emit('INPUT_MOVE', { direction: 'none' });
    }

    // Jump — debounced (Space, ↑, W)
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
      Phaser.Input.Keyboard.JustDown(this.keys.jumpAlt) ||
      Phaser.Input.Keyboard.JustDown(this.keys.jumpAlt2);
    if (jumpPressed && now - this.lastJumpTime > this.JUMP_DEBOUNCE_MS) {
      this.lastJumpTime = now;
      EventBus.emit('INPUT_JUMP', undefined);
    }

    // Abilities — no debounce (cooldown in AbilitySystem)
    if (Phaser.Input.Keyboard.JustDown(this.keys.ability0)) {
      EventBus.emit('INPUT_ABILITY_0', undefined);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.ability1)) {
      EventBus.emit('INPUT_ABILITY_1', undefined);
    }

    // Kiki — debounced
    if (Phaser.Input.Keyboard.JustDown(this.keys.kiki) && now - this.lastKikiTime > this.KIKI_DEBOUNCE_MS) {
      this.lastKikiTime = now;
      EventBus.emit('INPUT_KIKI', undefined);
    }

    // Pause — debounced
    if (Phaser.Input.Keyboard.JustDown(this.keys.pause) && now - this.lastPauseTime > this.PAUSE_DEBOUNCE_MS) {
      this.lastPauseTime = now;
      EventBus.emit('INPUT_PAUSE', undefined);
    }
  }

  destroy(): void {
    this.scene.input.keyboard?.clearCaptures();
  }
}
