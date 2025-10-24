// @/lib/cipher-ability-resolver.ts
'use server';

import type { GameState, GameCardData, PlayerState, CipherAbilityContext } from '@/lib/types';
import { cipherCards } from '@/lib/card-data/cipher-cards';
import { cloneDeep } from 'lodash';

/**
 * Draws a specified number of cards from a player's deck to their hand.
 * This is a helper function and does not modify the state directly, but returns the new hand and deck.
 */
function drawCards(player: PlayerState, amount: number, deckType: 'battleDeck' | 'survivalDeck'): { hand: GameCardData[], deck: GameCardData[] } {
    const deck = player[deckType];
    const newCards = deck.slice(0, amount);
    const remainingDeck = deck.slice(amount);
    const newHand = [...player.hand, ...newCards];
    return { hand: newHand, deck: remainingDeck };
}


export async function resolveCipherAbility({
  playerId,
  isAscended,
  abilityIndex,
  gameState,
  targetId,
  recursionCount = 0,
  ignoreCost = false,
}: CipherAbilityContext): Promise<GameState> {
  const state = cloneDeep(gameState);
  const player = state.players.find(p => p.id === playerId);
  if (!player) return state;

  const cipherData = cipherCards.find(card => card.id === player.cipher.id);
  if (!cipherData) return state;

  const cardFace = isAscended ? cipherData.back : cipherData.front;
  
  if (player.cipherAbilityUsed && recursionCount === 0 && !ignoreCost) return state;

  const abilityText = cardFace.description.split('\n')[abilityIndex];
  if (!abilityText) return state;

  const costMatch = abilityText.match(/^([+-]\d+):/);
  const cost = costMatch ? parseInt(costMatch[1], 10) : 0;

  // Check if player can afford the cost (if it's a cost)
  if (cost < 0 && player.cipherHP < Math.abs(cost) && !ignoreCost) {
      return state; // Not enough HP to use ability
  }

  // Apply cost and mark ability as used (only on initial call)
  if (recursionCount === 0 && !ignoreCost) {
    player.cipherHP += cost;
    player.cipherAbilityUsed = true;
  }
  
  // A helper to find the target minion or return null
  const getTargetMinion = () => targetId ? state.minions.find(m => m.id === targetId) : null;
  
  switch (cardFace.name) {
    case 'Ixital, the Chronobeast':
      if(abilityIndex === 0) { // +1: Deal 100 Titan Damage (TESTING)
        state.titanHP = Math.max(0, state.titanHP - 100);
      } else if (abilityIndex === 1) { // -3: Move minions back
        const distance = 3;
        state.minions = state.minions.map(minion => ({
            ...minion,
            positionIndex: Math.max(0, minion.positionIndex - distance)
        }));
      } else if (abilityIndex === 2) { // -10: Damage veil/titan with coin flip repeat
        const damage = 12;
        if(state.veilIntegrity > 0) {
            state.veilIntegrity = Math.max(0, state.veilIntegrity - damage);
            if (state.veilIntegrity <= 0) {
                state.veilTargetable = true;
            }
        } else {
            state.titanHP = Math.max(0, state.titanHP - damage);
        }

        // Coin flip for repeat
        if (Math.random() > 0.5 && recursionCount < 1) {
            return resolveCipherAbility({ playerId, isAscended, abilityIndex, gameState: state, targetId, recursionCount: recursionCount + 1 });
        }
      }
      break;
    
    case 'Ixital, Ascended':
        if(abilityIndex === 0) { // +2: Look at the top cards and draw one.
            const peekAmount = 4;
            const drawAmount = 2;
            player.needsToPeek = { deckType: 'battleDeck', count: peekAmount, drawAmount };
        } else if (abilityIndex === 1) { // -4: Move minions back
            const distance = 3;
            const damage = 5;
            state.minions = state.minions.map(minion => ({
                ...minion,
                positionIndex: Math.max(0, minion.positionIndex - distance)
            }));
            if (damage > 0) {
                state.titanHP -= damage;
            }
        } else if (abilityIndex === 2) { // -10: Damage veil/titan with coin flip repeat
            const damage = 15;
            if(state.veilIntegrity > 0) {
                state.veilIntegrity = Math.max(0, state.veilIntegrity - damage);
                if (state.veilIntegrity <= 0) {
                    state.veilTargetable = true;
                }
            } else {
                state.titanHP = Math.max(0, state.titanHP - damage);
            }

            // Coin flip for repeat
            const flip = Math.random();
            if (flip > 0.5 && recursionCount < 2) {
                return resolveCipherAbility({ playerId, isAscended, abilityIndex, gameState: state, targetId, recursionCount: recursionCount + 1 });
            }
        }
        break;

    case 'Wesnik, Greenhouse Sentry':
    case 'Wesnik, Ascended':
        const wesnikDamage = isAscended ? 4 : 2;
        const wesnikAllMinionDamage = isAscended ? 5 : 3;

        if (abilityIndex === 0) { // +2: Damage target and draw
            const targetMinion = getTargetMinion();
            if (targetMinion) {
                targetMinion.hp -= wesnikDamage;
            } else if (targetId === 'titan-core') {
                 if(state.veilIntegrity > 0) state.veilIntegrity -= wesnikDamage;
                 else state.titanHP -= wesnikDamage;
            }
            const { hand, deck } = drawCards(player, 1, 'survivalDeck');
            player.hand = hand;
            player.survivalDeck = deck;

        } else if (abilityIndex === 1) { // -2: Damage all minions and draw
            state.minions.forEach(minion => minion.hp -= wesnikAllMinionDamage);
            const { hand, deck } = drawCards(player, 1, 'survivalDeck');
            player.hand = hand;
            player.survivalDeck = deck;

        } else if (abilityIndex === 2) { // -6: Paralyze and damage titan
            const numToParalyze = isAscended ? state.minions.length : 3;
            state.minions.slice(0, numToParalyze).forEach(minion => minion.paralyzed = true);
            state.titanHP -= 3;
        } else if (abilityIndex === 3) { // -20: Ultimate
            player.currentEE = player.eeMax;
            const numToDraw = isAscended ? 2 : 1;
            // Auto-cast logic not implemented, just drawing for now
            const { hand: newHand, deck: newDeck } = drawCards(player, numToDraw, 'battleDeck');
            player.hand = newHand;
            player.battleDeck = newDeck;
            const { hand: finalHand, deck: finalDeck } = drawCards(player, numToDraw, 'survivalDeck');
            player.hand = finalHand;
            player.survivalDeck = finalDeck;
        }
        break;

    case 'Urana, Pride Guardian':
    case 'Urana, Ascended':
        if (abilityIndex === 0) { // +1/+2: Damage all minions, gain CP/HP
            let minionsHit = 0;
            const damage = isAscended ? 2 : 1;
            state.minions.forEach(m => {
                if (m.hp > 0) {
                    m.hp -= damage;
                    minionsHit++;
                }
            });
            player.corePower += minionsHit * (isAscended ? 2 : 1);
        } else if (abilityIndex === 1) { // -10/-20: Gain CP based on active Ciphers
            const activeCiphers = state.players.filter(p => p.cipherHP > 0).length;
            const cpGain = (isAscended ? 20 : 10) * activeCiphers;
            state.corePower += cpGain;
        } else if (abilityIndex === 2) { // -20/-40: Damage and gain CP
            const damage = isAscended ? 20 : 10;
            const cpGain = isAscended ? 40 : 20;
            const targetMinion = getTargetMinion();
            if (targetMinion) {
                targetMinion.hp -= damage;
            } else if (targetId === 'titan-core') {
                state.titanHP -= damage;
            }
            state.corePower += cpGain;
        }
        break;

    case 'Orion, Starborn Phoenix':
    case 'Orion, Ascended':
        if(abilityIndex === 0) { // +2: Damage and coin flip for draw
            const damage = isAscended ? 7 : 4;
            const targetMinion = getTargetMinion();
            if (targetMinion) {
               targetMinion.hp -= damage;
            } else if (targetId === 'titan-core') {
               state.titanHP -= damage;
            }
            if(Math.random() > 0.5) {
                const { hand, deck } = drawCards(player, 2, 'survivalDeck');
                player.hand = hand;
                player.survivalDeck = deck;
            }
        } else if (abilityIndex === 1) { // -4: Recharge EE and draw
            const amount = isAscended ? 5 : 3;
            player.currentEE = Math.min(player.eeMax, player.currentEE + amount);
            const { hand, deck } = drawCards(player, 1, 'battleDeck');
            player.hand = hand;
            player.battleDeck = deck;
            const { hand: sHand, deck: sDeck } = drawCards(player, 1, 'survivalDeck');
            player.hand = sHand;
            player.survivalDeck = sDeck;
        } else if (abilityIndex === 2) { // -12: Damage titan and draw
            state.titanHP -= isAscended ? 25 : 12;
            const { hand, deck } = drawCards(player, 2, 'battleDeck');
            player.hand = hand;
            player.battleDeck = deck;
        }
        break;

    default:
      console.warn(`Unknown cipher or ability: ${cardFace.name}`);
      break;
  }
  
  const newlyDefeatedMinions = state.minions.filter(m => m.hp <= 0).length;
  if (newlyDefeatedMinions > 0) {
      const integrityLoss = newlyDefeatedMinions * 10;
      state.veilIntegrity = Math.max(0, state.veilIntegrity - integrityLoss);
       if (state.veilIntegrity <= 0) {
        state.veilTargetable = true;
      }
  }

  // Filter out defeated minions
  state.minions = state.minions.filter(m => m.hp > 0);

  return state;
}
