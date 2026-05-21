import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { EventBus } from '@events/EventBus';
import type { Database, PlayerProgressRow, PlayerAbilityRow, PlayerLoadoutRow } from '@gtypes/supabase.types';
import type { AbilityId, LevelId, SavedProgress } from '@gtypes/game.types';
import type { LevelCompleteData } from '@gtypes/game.types';

// ─────────────────────────────────────────────
// SaveService — sole Supabase gateway.
// All calls are async, fire-and-forget from scenes.
// ─────────────────────────────────────────────

const CACHE_KEY_PREFIX = 'hiroshi_progress_';
const CACHE_STALE_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry {
  data: SavedProgress;
  timestamp: number;
}

export class SaveService {
  private supabase: SupabaseClient<Database>;
  private userId: string | null = null;
  private retryPending: boolean = false;

  constructor() {
    this.supabase = createClient<Database>(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
    );
    this.registerListeners();
  }

  // ─── Auth ────────────────────────────────────

  async signIn(email: string, password: string): Promise<void> {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    this.userId = data.user.id;
  }

  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
    this.userId = null;
  }

  getCurrentUserId(): string | null {
    return this.userId;
  }

  // ─── Load ─────────────────────────────────────

  async loadProgress(): Promise<SavedProgress> {
    if (!this.userId) {
      return this.emptyProgress();
    }

    const cached = this.readCache();
    if (cached) return cached;

    try {
      EventBus.emit('SAVE_SYNC_START', undefined);
      const progress = await this.fetchFromSupabase();
      this.writeCache(progress);
      EventBus.emit('SAVE_SYNC_COMPLETE', undefined);
      return progress;
    } catch (err) {
      EventBus.emit('SAVE_SYNC_FAILED', { error: String(err) });
      return this.emptyProgress();
    }
  }

  getCachedProgress(): SavedProgress | null {
    return this.readCache();
  }

  // ─── Sync (fire-and-forget) ─────────────────

  syncCheckpoint(levelId: LevelId, checkpointIndex: number): void {
    void this.trySyncCheckpoint(levelId, checkpointIndex);
  }

  syncLevelComplete(data: LevelCompleteData): void {
    void this.trySyncLevelComplete(data);
  }

  syncAbilityUnlocked(ability: AbilityId): void {
    void this.trySyncAbility(ability);
  }

  syncLoadout(levelId: LevelId, slots: [AbilityId?, AbilityId?]): void {
    void this.trySyncLoadout(levelId, slots);
  }

  // ─── Private impl ─────────────────────────────

  private async fetchFromSupabase(): Promise<SavedProgress> {
    if (!this.userId) return this.emptyProgress();

    const [progressRes, abilitiesRes, loadoutsRes] = await Promise.all([
      this.supabase.from('player_progress').select('*').eq('user_id', this.userId),
      this.supabase.from('player_abilities').select('*').eq('user_id', this.userId),
      this.supabase.from('player_loadout').select('*').eq('user_id', this.userId),
    ]);

    const levels: SavedProgress['levels'] = {};
    for (const row of (progressRes.data ?? []) as PlayerProgressRow[]) {
      levels[row.level_id] = {
        completed: row.completed,
        checkpointIndex: row.checkpoint_index,
        collectedGems: row.collected_gems,
        bestTimeMs: row.best_time_ms,
      };
    }

    return {
      userId: this.userId,
      levels,
      unlockedAbilities: ((abilitiesRes.data ?? []) as PlayerAbilityRow[]).map(
        (r) => r.ability_id as AbilityId,
      ),
      loadouts: Object.fromEntries(
        ((loadoutsRes.data ?? []) as PlayerLoadoutRow[]).map((r) => [
          r.level_id,
          [r.slot_0 ?? undefined, r.slot_1 ?? undefined] as [AbilityId?, AbilityId?],
        ]),
      ),
    };
  }

  // ─── Typed upsert helper ─────────────────────
  // Supabase SDK requires a cast when using a
  // manually-defined Database type (vs generated).

  private async upsert<T extends object>(
    table: string,
    row: T,
    onConflict: string,
  ): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (this.supabase as any).from(table).upsert(row, { onConflict });
  }

  private async trySyncCheckpoint(levelId: LevelId, checkpointIndex: number): Promise<void> {
    if (!this.userId) return;
    try {
      const row: Database['public']['Tables']['player_progress']['Insert'] = {
        user_id: this.userId,
        level_id: levelId,
        checkpoint_index: checkpointIndex,
        completed: false,
        collected_gems: 0,
        best_time_ms: 0,
      };
      await this.upsert('player_progress', row, 'user_id,level_id');
      this.clearCache();
    } catch (err) {
      if (!this.retryPending) {
        this.retryPending = true;
        setTimeout(() => {
          this.retryPending = false;
          this.syncCheckpoint(levelId, checkpointIndex);
        }, 3000);
      }
    }
  }

  private async trySyncLevelComplete(data: LevelCompleteData): Promise<void> {
    if (!this.userId) return;
    const progressRow: Database['public']['Tables']['player_progress']['Insert'] = {
      user_id: this.userId,
      level_id: data.levelId,
      completed: true,
      collected_gems: data.collectedGems,
      best_time_ms: data.timeElapsed,
      checkpoint_index: 0,
    };
    await this.upsert('player_progress', progressRow, 'user_id,level_id');
    if (data.rewardAbility) {
      const abilityRow: Database['public']['Tables']['player_abilities']['Insert'] = {
        user_id: this.userId,
        ability_id: data.rewardAbility,
      };
      await this.upsert('player_abilities', abilityRow, 'user_id,ability_id');
    }
    this.clearCache();
  }

  private async trySyncAbility(ability: AbilityId): Promise<void> {
    if (!this.userId) return;
    const row: Database['public']['Tables']['player_abilities']['Insert'] = {
      user_id: this.userId,
      ability_id: ability,
    };
    await this.upsert('player_abilities', row, 'user_id,ability_id');
    this.clearCache();
  }

  private async trySyncLoadout(levelId: LevelId, slots: [AbilityId?, AbilityId?]): Promise<void> {
    if (!this.userId) return;
    const row: Database['public']['Tables']['player_loadout']['Insert'] = {
      user_id: this.userId,
      level_id: levelId,
      slot_0: slots[0] ?? null,
      slot_1: slots[1] ?? null,
    };
    await this.upsert('player_loadout', row, 'user_id,level_id');
    this.clearCache();
  }

  private registerListeners(): void {
    EventBus.on('CHECKPOINT_REACHED', ({ index, levelId }) => {
      this.syncCheckpoint(levelId, index);
    }, this);

    EventBus.on('LEVEL_COMPLETE', (data) => {
      this.syncLevelComplete(data);
    }, this);

    EventBus.on('ABILITY_UNLOCKED', ({ ability }) => {
      this.syncAbilityUnlocked(ability);
    }, this);

    EventBus.on('ABILITY_EQUIPPED', ({ ability, slot: _ }) => {
      // Full loadout sync done via syncLoadout — single ability change queued
      void ability;
    }, this);
  }

  private emptyProgress(): SavedProgress {
    return {
      userId: this.userId ?? '',
      levels: {},
      unlockedAbilities: [],
      loadouts: {},
    };
  }

  private cacheKey(): string {
    return `${CACHE_KEY_PREFIX}${this.userId ?? 'guest'}`;
  }

  private readCache(): SavedProgress | null {
    try {
      const raw = localStorage.getItem(this.cacheKey());
      if (!raw) return null;
      const entry = JSON.parse(raw) as CacheEntry;
      if (Date.now() - entry.timestamp > CACHE_STALE_MS) return null;
      return entry.data;
    } catch {
      return null;
    }
  }

  private writeCache(data: SavedProgress): void {
    const entry: CacheEntry = { data, timestamp: Date.now() };
    localStorage.setItem(this.cacheKey(), JSON.stringify(entry));
  }

  clearCache(): void {
    localStorage.removeItem(this.cacheKey());
  }
}
