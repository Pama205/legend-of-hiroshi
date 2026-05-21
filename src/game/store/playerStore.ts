import type { AbilityId, EmotionState, LevelId } from '@gtypes/game.types';

// ─────────────────────────────────────────────
// playerStore — runtime player state.
// Single source of truth during a session.
// ─────────────────────────────────────────────

export interface PlayerState {
  userId: string;
  health: number;
  emotionState: EmotionState;
  equippedAbilities: [AbilityId?, AbilityId?];
  unlockedAbilities: AbilityId[];
  kikiEnergy: number;
  currentLevelId: LevelId | null;
  collectedGems: number;
}

const initialState: PlayerState = {
  userId: '',
  health: 100,
  emotionState: 'calm',
  equippedAbilities: [],
  unlockedAbilities: [],
  kikiEnergy: 100,
  currentLevelId: null,
  collectedGems: 0,
};

let state: PlayerState = { ...initialState };

export const playerStore = {
  get(): Readonly<PlayerState> {
    return state;
  },

  set<K extends keyof PlayerState>(key: K, value: PlayerState[K]): void {
    state = { ...state, [key]: value };
  },

  reset(): void {
    state = { ...initialState };
  },
};
