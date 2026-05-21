import type { LevelId, SavedProgress, LevelProgress } from '@gtypes/game.types';

// ─────────────────────────────────────────────
// ProgressService — runtime progress queries.
// Reads from cached SavedProgress, no I/O.
// ─────────────────────────────────────────────

export class ProgressService {
  private progress: SavedProgress | null = null;

  load(progress: SavedProgress): void {
    this.progress = progress;
  }

  getLevelProgress(levelId: LevelId): LevelProgress | null {
    return this.progress?.levels[levelId] ?? null;
  }

  isLevelCompleted(levelId: LevelId): boolean {
    return this.progress?.levels[levelId]?.completed ?? false;
  }

  getLastCheckpoint(levelId: LevelId): number {
    return this.progress?.levels[levelId]?.checkpointIndex ?? 0;
  }

  isAbilityUnlocked(abilityId: string): boolean {
    return this.progress?.unlockedAbilities.includes(abilityId as never) ?? false;
  }

  getCompletedLevels(): LevelId[] {
    if (!this.progress) return [];
    return (Object.entries(this.progress.levels) as [LevelId, LevelProgress][])
      .filter(([, p]) => p.completed)
      .map(([id]) => id);
  }
}
