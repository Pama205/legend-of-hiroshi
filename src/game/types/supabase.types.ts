import type { AbilityId, LevelId, LevelProgress } from './game.types';

// ─────────────────────────────────────────────
// Supabase table row types (mirrors SQL schema)
// ─────────────────────────────────────────────

export interface ProfileRow {
  id: string;
  display_name: string;
  created_at: string;
}

export interface PlayerProgressRow {
  id: string;
  user_id: string;
  level_id: LevelId;
  completed: boolean;
  checkpoint_index: number;
  collected_gems: number;
  best_time_ms: number;
  updated_at: string;
}

export interface PlayerAbilityRow {
  id: string;
  user_id: string;
  ability_id: AbilityId;
  unlocked_at: string;
}

export interface PlayerLoadoutRow {
  id: string;
  user_id: string;
  level_id: LevelId;
  slot_0: AbilityId | null;
  slot_1: AbilityId | null;
  updated_at: string;
}

// ─────────────────────────────────────────────
// Database type map (used with Supabase client)
// ─────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, 'created_at'>;
        Update: Partial<Omit<ProfileRow, 'id'>>;
      };
      player_progress: {
        Row: PlayerProgressRow;
        Insert: Omit<PlayerProgressRow, 'id' | 'updated_at'>;
        Update: Partial<Omit<PlayerProgressRow, 'id' | 'user_id' | 'level_id'>>;
      };
      player_abilities: {
        Row: PlayerAbilityRow;
        Insert: Omit<PlayerAbilityRow, 'id' | 'unlocked_at'>;
        Update: never;
      };
      player_loadout: {
        Row: PlayerLoadoutRow;
        Insert: Omit<PlayerLoadoutRow, 'id' | 'updated_at'>;
        Update: Partial<Pick<PlayerLoadoutRow, 'slot_0' | 'slot_1'>>;
      };
    };
  };
}

// ─────────────────────────────────────────────
// Mappers: DB rows → domain types
// ─────────────────────────────────────────────

export function rowToLevelProgress(row: PlayerProgressRow): LevelProgress {
  return {
    completed: row.completed,
    checkpointIndex: row.checkpoint_index,
    collectedGems: row.collected_gems,
    bestTimeMs: row.best_time_ms,
  };
}
