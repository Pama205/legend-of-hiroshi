import type { AbilityId } from './game.types';

export interface AbilityConfig {
  id: AbilityId;
  name: string;
  cooldownMs: number;
  durationMs: number | null;
  energyCost: number;
  animationKey: string;
  iconKey: string;
}

export interface LoadoutState {
  unlockedAbilities: AbilityId[];
  equippedAbilities: [AbilityId?, AbilityId?];
}

export class LoadoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LoadoutError';
  }
}

export class KikiInvocationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KikiInvocationError';
  }
}

export interface KikiEnergyState {
  current: number;
  max: 100;
  rechargeRate: number;
  invokeCost: number;
}
