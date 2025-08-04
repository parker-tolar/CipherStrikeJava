// @/lib/cipher-ability-resolver.ts
'use server';

import type { GameState } from '@/lib/types';
import { cipherCards } from '@/lib/card-data/cipher-cards';
import { cloneDeep } from 'lodash';

interface CipherAbilityContext {
  playerId: string;
  isAscended: boolean;
  abilityIndex: number;
  gameState: GameState;
  targetId?: string;
}

export async function resolveCipherAbility({
  playerId,
  isAscended,
  abilityIndex,
  gameState,
  targetId
}: CipherAbilityContext): Promise<GameState> {
  const state = cloneDeep(gameState);
  const player = state.players.find(p => p.id === playerId);
  if (!player) return state;

  const cipherData = cipherCards.find(card => card.id === player.cipher.id);
  if (!cipherData) return state;

  const cardFace = isAscended ? cipherData.back : cipherData.front;
  
  if (player.cipherAbilityUsed) return state;

  player.cipherAbilityUsed = true;
  
  switch (cardFace.name) {
    case 'Ixital, the Chronobeast':
    case 'Ixital, Ascended':
      if (abilityIndex === 1) { // Move minions back
        const distance = isAscended ? 3 : 3;
        state.minions = state.minions.map(minion => ({
          ...minion,
          positionIndex: Math.max(0, minion.positionIndex - distance)
        }));
      }
      if (abilityIndex === 2) { // Damage veil/titan
        if(state.veilIntegrity > 0) {
            state.veilIntegrity -= isAscended ? 15 : 12;
        } else {
            state.titanHP -= isAscended ? 15 : 12;
        }
      }
      break;

    case 'Wesnik, Greenhouse Sentry':
      if (abilityIndex === 0) { // +2: Deal 2 damage to a minion or titan
        if (targetId) {
          const targetMinion = state.minions.find(m => m.id === targetId);
          if (targetMinion) {
            targetMinion.hp -= 2;
          }
        } else {
            // As a fallback if no target somehow, damage titan
            state.titanHP -=2;
        }
      } else if (abilityIndex === 1) { // -2: Deal 3 damage to all minions
        state.minions.forEach(minion => minion.hp -= 3);
      } else if (abilityIndex === 2) { // -6: Paralyze 3 minions until your next turn, deal 3 damage to a titan
        state.minions.slice(0, 3).forEach(minion => minion.paralyzed = true);
        state.titanHP -= 3;
      }
      break;

    case 'Wesnik, Ascended':
        if(abilityIndex === 0) { // +2: Deal 4 damage to a minion or titan
            if (targetId) {
                const targetMinion = state.minions.find(m => m.id === targetId);
                if (targetMinion) targetMinion.hp -= 4;
            } else {
                state.titanHP -= 4;
            }
        } else if (abilityIndex === 1) { // -2: Deal 5 damage to all minions
            state.minions.forEach(minion => minion.hp -= 5);
        } else if (abilityIndex === 2) { // -6: Paralyze all minions, deal 3 damage to titan
            state.minions.forEach(minion => minion.paralyzed = true);
            state.titanHP -= 3;
        }
        break;

    case 'Urana, Pride Guardian':
    case 'Urana, Ascended':
       if (abilityIndex === 0) {
         let minionsHit = 0;
         state.minions.forEach(m => {
           if (m.hp > 0) {
             m.hp -= isAscended ? 2 : 1;
             minionsHit++;
           }
         });
         player.corePower += minionsHit * (isAscended ? 2 : 1);
         player.cipherHP += minionsHit * 2;
       }
      break;

    case 'Orion, Starborn Phoenix':
    case 'Orion, Ascended':
      if (abilityIndex === 1) {
        const amount = isAscended ? 5 : 3;
        player.currentEE = Math.min(player.eeMax, player.currentEE + amount);
      }
      if (abilityIndex === 2) {
        state.titanHP -= isAscended ? 25 : 12;
      }
      break;

    default:
      console.warn(`Unknown cipher or ability: ${cardFace.name}`);
      break;
  }
  
  state.minions = state.minions.filter(m => m.hp > 0);

  return state;
}
