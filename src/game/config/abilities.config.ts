import type { AbilityConfig } from '@gtypes/ability.types';
import type { AbilityId } from '@gtypes/game.types';

export const ABILITIES_CONFIG: Record<AbilityId, AbilityConfig> = {
  'wind-dash': {
    id: 'wind-dash',
    name: 'Impulso de Viento',
    cooldownMs: 3000,
    durationMs: 600,
    energyCost: 0,
    animationKey: 'hiroshi-ability',
    iconKey: 'icon-ability-wind-dash',
  },
  'kiki-invoke': {
    id: 'kiki-invoke',
    name: 'Invocar a Kiki',
    cooldownMs: 0,
    durationMs: null,
    energyCost: 25,
    animationKey: 'kiki-summon',
    iconKey: 'icon-ability-kiki-invoke',
  },
  'maternal-shield': {
    id: 'maternal-shield',
    name: 'Escudo Materno',
    cooldownMs: 8000,
    durationMs: 5000,
    energyCost: 0,
    animationKey: 'hiroshi-shield',
    iconKey: 'icon-ability-maternal-shield',
  },
};

export const MAX_ABILITIES_EQUIPPED = 2 as const;
