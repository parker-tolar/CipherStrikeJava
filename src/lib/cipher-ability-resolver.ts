// @/lib/cipher-ability-resolver.ts
'use server';

import type { GameState, PlayerState } from '@/lib/types';
import { cipherCards } from '@/lib/card-data/cipher-cards';
import { cloneDeep } from 'lodash';

interface CipherAbilityContext {
  playerId: string;
  isAscended: boolean;
  abilityIndex: number; // 0, 1, or 2
  gameState: GameState;
}

export async function resolveCipherAbility({
  playerId,
  isAscended,
  abilityIndex,
  gameState
}: CipherAbilityContext): Promise<GameState> {
  const state = cloneDeep(gameState); // Create a safe copy to mutate
  const player = state.players.find(p => p.id === playerId);
  if (!player) return state;

  const cipherData = cipherCards.find(card => card.id === player.cipher.id);
  if (!cipherData) return state;

  const cardFace = isAscended ? cipherData.back : cipherData.front;
  
  // Basic validation
  if (player.cipherAbilityUsed) return state;

  // Mark ability as used for this turn
  player.cipherAbilityUsed = true;
  
  // NOTE: This is a simplified resolver. It does not handle costs or complex targeting yet.
  // It demonstrates the core functionality of mutating state based on abilities.

  switch (cardFace.name) {
    case 'Ixital, the Chronobeast':
    case 'Ixital, Ascended':
      if (abilityIndex === 1) { // Move minions back
        const distance = isAscended ? 3 : 3; // Same for both for now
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
    case 'Wesnik, Ascended':
        if(isAscended) {
            if(abilityIndex === 1) { // Deal 5 damage to all minions
                state.minions.forEach(minion => minion.hp -= 5);
            }
        } else {
            if(abilityIndex === 0) { // Deal 1 damage to all minions, gain CP and HP
                let minionsHit = 0;
                state.minions.forEach(minion => {
                    if(minion.hp > 0) {
                        minion.hp -= 1;
                        minionsHit++;
                    }
                });
                player.corePower += minionsHit;
                player.cipherHP += minionsHit;
            }
        }
      break;

    case 'Urana, Pride Guardian':
    case 'Urana, Ascended':
       if (abilityIndex === 0) { // +1: Deal 1 damage to all minions, gain 1 core power and 2 Cipher HP for each minion hit.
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
      if (abilityIndex === 1) { // Recharge EE
        const amount = isAscended ? 5 : 3;
        player.currentEE = Math.min(player.eeMax, player.currentEE + amount);
      }
      if (abilityIndex === 2) { // Damage titan
        state.titanHP -= isAscended ? 25 : 12;
      }
      break;

    default:
      console.warn(`Unknown cipher or ability: ${cardFace.name}`);
      break;
  }
  
  // Filter out defeated minions
  state.minions = state.minions.filter(m => m.hp > 0);

  return state;
}
