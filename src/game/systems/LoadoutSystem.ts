import { EventBus } from '@events/EventBus';
import { MAX_ABILITIES_EQUIPPED } from '@config/abilities.config';
import type { AbilityId } from '@gtypes/game.types';
import { LoadoutError } from '@gtypes/ability.types';

export class LoadoutSystem {
  private unlockedAbilities: AbilityId[] = [];
  private equippedAbilities: [AbilityId?, AbilityId?] = [];

  init(unlockedAbilities: AbilityId[]): void {
    this.unlockedAbilities = [...unlockedAbilities];
    this.equippedAbilities = [];
  }

  equip(ability: AbilityId, slot: 0 | 1): void {
    if (!this.unlockedAbilities.includes(ability)) {
      throw new LoadoutError(`Ability "${ability}" is not unlocked.`);
    }
    const filledSlots = this.equippedAbilities.filter(Boolean).length;
    if (filledSlots >= MAX_ABILITIES_EQUIPPED && !this.equippedAbilities[slot]) {
      throw new LoadoutError(`All ${MAX_ABILITIES_EQUIPPED} ability slots are filled.`);
    }
    this.equippedAbilities[slot] = ability;
    EventBus.emit('ABILITY_EQUIPPED', { ability, slot });
  }

  unequip(slot: 0 | 1): void {
    const copy: [AbilityId?, AbilityId?] = [...this.equippedAbilities];
    copy[slot] = undefined;
    this.equippedAbilities = copy;
    EventBus.emit('ABILITY_UNEQUIPPED', { slot });
  }

  unlock(ability: AbilityId): void {
    if (!this.unlockedAbilities.includes(ability)) {
      this.unlockedAbilities.push(ability);
      EventBus.emit('ABILITY_UNLOCKED', { ability });
    }
  }

  getEquipped(): [AbilityId?, AbilityId?] {
    return [...this.equippedAbilities] as [AbilityId?, AbilityId?];
  }

  getUnlocked(): AbilityId[] {
    return [...this.unlockedAbilities];
  }

  isEquipped(ability: AbilityId): boolean {
    return this.equippedAbilities.includes(ability);
  }

  destroy(): void {
    this.equippedAbilities = [];
  }
}
