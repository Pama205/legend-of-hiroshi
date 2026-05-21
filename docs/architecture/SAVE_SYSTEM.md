# SAVE_SYSTEM.md

> Scope: Supabase schema, SaveService contract, local cache strategy, multi-profile support.
> Load when working on persistence or cloud sync.

## Supabase Schema

```sql
-- profiles: one row per authenticated user
create table profiles (
  id          uuid primary key references auth.users(id),
  display_name text not null,
  created_at  timestamptz default now()
);

-- player_progress: one row per user per level
create table player_progress (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete cascade,
  level_id        text not null,                -- LevelId enum value
  completed       boolean default false,
  checkpoint_index int default 0,
  collected_gems  int default 0,
  best_time_ms    int default 0,
  updated_at      timestamptz default now(),
  unique(user_id, level_id)
);

-- player_abilities: unlocked abilities per user
create table player_abilities (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  ability_id  text not null,                    -- AbilityId enum value
  unlocked_at timestamptz default now(),
  unique(user_id, ability_id)
);

-- player_loadout: saved loadout per level per user
create table player_loadout (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  level_id    text not null,
  slot_0      text,                             -- AbilityId or null
  slot_1      text,                             -- AbilityId or null
  updated_at  timestamptz default now(),
  unique(user_id, level_id)
);
```

## TypeScript Types

```typescript
// src/game/types/supabase.types.ts

interface SavedProgress {
  userId: string;
  levels: Record<LevelId, LevelProgress>;
  unlockedAbilities: AbilityId[];
  loadouts: Record<LevelId, [AbilityId?, AbilityId?]>;
}

interface LevelProgress {
  completed: boolean;
  checkpointIndex: number;
  collectedGems: number;
  bestTimeMs: number;
}
```

## SaveService Contract

**File:** `src/game/services/SaveService.ts`

```typescript
class SaveService {
  // Auth
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  getCurrentUserId(): string | null;

  // Load
  loadProgress(): Promise<SavedProgress>;
  // Reads from localCache first; fetches from Supabase if stale or missing

  // Save
  syncCheckpoint(levelId: LevelId, checkpointIndex: number): Promise<void>;
  syncLevelComplete(data: LevelCompleteData): Promise<void>;
  syncAbilityUnlocked(ability: AbilityId): Promise<void>;
  syncLoadout(levelId: LevelId, slots: [AbilityId?, AbilityId?]): Promise<void>;

  // Local cache
  getCachedProgress(): SavedProgress | null;
  clearCache(): void;
}
```

## Local Cache Strategy

| Scenario | Behavior |
|----------|----------|
| Online + fresh data | Read from Supabase, write to `localStorage` |
| Online + stale cache | Fetch from Supabase, merge, update cache |
| Offline | Read from `localStorage` only |
| Auth expired | Use cache, queue sync for next auth |

**Cache key:** `hiroshi_progress_{userId}`
**Stale threshold:** 5 minutes

## Event Integration

`SaveService` listens to these events (registered in its `init()`, never in scenes):

| Event | Action |
|-------|--------|
| `CHECKPOINT_REACHED` | `syncCheckpoint()` |
| `LEVEL_COMPLETE` | `syncLevelComplete()` |
| `ABILITY_UNLOCKED` | `syncAbilityUnlocked()` |
| `ABILITY_EQUIPPED` | `syncLoadout()` |

## Rules

- Scenes never import or call `SaveService` directly.
- All sync calls are fire-and-forget with error logging — never block gameplay.
- `loadProgress()` is called once at `MainMenuScene` start.
- Failed syncs are retried once after 3 seconds. After that, local cache is canonical.
- No Supabase import outside `SaveService` and `supabase.types.ts`.
