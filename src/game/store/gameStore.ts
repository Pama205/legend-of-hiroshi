import type { GameState, LevelId } from '@gtypes/game.types';

// ─────────────────────────────────────────────
// gameStore — top-level game state.
// ─────────────────────────────────────────────

export interface GameStateData {
  state: GameState;
  currentLevelId: LevelId | null;
  isPaused: boolean;
  sessionStartTime: number;
}

const initialState: GameStateData = {
  state: 'boot',
  currentLevelId: null,
  isPaused: false,
  sessionStartTime: 0,
};

let data: GameStateData = { ...initialState };

export const gameStore = {
  get(): Readonly<GameStateData> {
    return data;
  },

  set<K extends keyof GameStateData>(key: K, value: GameStateData[K]): void {
    data = { ...data, [key]: value };
  },

  reset(): void {
    data = { ...initialState };
  },
};
