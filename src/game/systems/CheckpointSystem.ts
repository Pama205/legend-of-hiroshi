import Phaser from 'phaser';
import { EventBus } from '@events/EventBus';
import type { LevelId } from '@gtypes/game.types';
import type { Checkpoint } from '@gtypes/game.types';
import type { Hiroshi } from '@entities/Hiroshi';

export class CheckpointSystem {
  private checkpoints: Checkpoint[] = [];
  private levelId!: LevelId;

  init(levelId: LevelId, checkpoints: Checkpoint[]): void {
    this.levelId = levelId;
    this.checkpoints = checkpoints.map((cp) => ({ ...cp, reached: false }));
  }

  registerReached(index: number): void {
    const cp = this.checkpoints[index];
    if (!cp || cp.reached) return;
    cp.reached = true;
    EventBus.emit('CHECKPOINT_REACHED', { index, levelId: this.levelId });
  }

  getLastReached(): Checkpoint | null {
    const reached = this.checkpoints.filter((cp) => cp.reached);
    return reached[reached.length - 1] ?? null;
  }

  respawnHiroshi(hiroshi: Hiroshi): void {
    const cp = this.getLastReached();
    if (!cp) return;
    hiroshi.getSprite().setPosition(cp.x, cp.y);
    hiroshi.respawn(cp.index);
  }

  destroy(): void {
    this.checkpoints = [];
  }
}

// Suppress Phaser import warning — used via type in scene context
void Phaser;
