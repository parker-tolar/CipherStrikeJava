
// @/lib/cipher-ability-resolver.ts
'use server';

import type { GameState, GameCardData, PlayerState } from '@/lib/types';
import { cipherCards } from '@/lib/card-data/cipher-cards';
import { cloneDeep } from 'lodash';

/**
 * Draws a specified number of cards from a player's deck to their hand.
 * This is a helper function and does not modify the state directly, but returns the new hand and deck.
 */
function drawCards(player: PlayerState, amount: number): { hand: GameCardData[], deck: GameCardData[] } {
    const newCards = player.deck.slice(0, amount);
    const remainingDeck = player.deck.slice(amount);
    const newHand = [...player.hand, ...newCards];
    return { hand: newHand, deck: remainingDeck };
}

interface CipherAbilityContext {
  playerId: string;
  isAscended: boolean;
  abilityIndex: number;
  gameState: GameState;
  targetId?: string;
  recursionCount?: number; // Guard against infinite loops
}

export async function resolveCipherAbility({
  playerId,
  isAscended,
  abilityIndex,
  gameState,
  targetId,
  recursionCount = 0
}: CipherAbilityContext): Promise<GameState> {
  const state = cloneDeep(gameState);
  const player = state.players.find(p => p.id === playerId);
  if (!player) return state;

  const cipherData = cipherCards.find(card => card.id === player.cipher.id);
  if (!cipherData) return state;

  const cardFace = isAscended ? cipherData.back : cipherData.front;
  
  if (player.cipherAbilityUsed && recursionCount === 0) return state;

  const abilityText = cardFace.description.split('\n')[abilityIndex];
  if (!abilityText) return state;

  const costMatch = abilityText.match(/^([+-]\d+):/);
  const cost = costMatch ? parseInt(costMatch[1], 10) : 0;

  // Check if player can afford the cost (if it's a cost)
  if (cost < 0 && player.cipherHP < Math.abs(cost)) {
      return state; // Not enough HP to use ability
  }

  // Apply cost and mark ability as used (only on initial call)
  if (recursionCount === 0) {
    player.cipherHP += cost;
    player.cipherAbilityUsed = true;
  }
  
  // A helper to find the target minion or return null
  const getTargetMinion = () => targetId ? state.minions.find(m => m.id === targetId) : null;
  
  switch (cardFace.name) {
    case 'Ixital, the Chronobeast':
    case 'Ixital, Ascended':
        if(abilityIndex === 0) { // +1/+2: Deck peek and draw
            const drawAmount = isAscended ? 2 : 1;
            // Note: Peek/reorder logic is not implemented yet, just drawing.
            const { hand, deck } = drawCards(player, drawAmount);
            player.hand = hand;
            player.deck = deck;
        } else if (abilityIndex === 1) { // -3/-4: Move minions back
            const distance = isAscended ? 4 : 3;
            state.minions = state.minions.map(minion => ({
                ...minion,
                positionIndex: Math.max(0, minion.positionIndex - distance)
            }));
        } else if (abilityIndex === 2) { // -10: Damage veil/titan with coin flip repeat
            const damage = isAscended ? 15 : 12;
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
                // Repeat this ability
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
            } else {
                state.titanHP -= wesnikDamage;
            }
            const { hand, deck } = drawCards(player, 1);
            player.hand = hand;
            player.deck = deck;

        } else if (abilityIndex === 1) { // -2: Damage all minions and draw
            state.minions.forEach(minion => minion.hp -= wesnikAllMinionDamage);
            const { hand, deck } = drawCards(player, 1);
            player.hand = hand;
            player.deck = deck;

        } else if (abilityIndex === 2) { // -6: Paralyze and damage titan
            const numToParalyze = isAscended ? state.minions.length : 3;
            state.minions.slice(0, numToParalyze).forEach(minion => minion.paralyzed = true);
            state.titanHP -= 3;
        } else if (abilityIndex === 3) { // -20: Ultimate
            player.currentEE = player.eeMax;
            const numToDraw = isAscended ? 2 : 1;
            // Auto-cast logic not implemented, just drawing for now
            const { hand: handBattle, deck: deckBattle } = drawCards(player, numToDraw);
            player.hand = handBattle;
            player.deck = deckBattle;
            const { hand: handSurvival, deck: deckSurvival } = drawCards(player, numToDraw);
            player.hand = handSurvival;
            player.deck = deckSurvival;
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
            } else {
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
            } else {
               state.titanHP -= damage;
            }
            if(Math.random() > 0.5) {
                const { hand, deck } = drawCards(player, 2);
                player.hand = hand;
                player.deck = deck;
            }
        } else if (abilityIndex === 1) { // -4: Recharge EE and draw
            const amount = isAscended ? 5 : 3;
            player.currentEE = Math.min(player.eeMax, player.currentEE + amount);
            const { hand, deck } = drawCards(player, 2); // 1 survival, 1 battle
            player.hand = hand;
            player.deck = deck;
        } else if (abilityIndex === 2) { // -12: Damage titan and draw
            state.titanHP -= isAscended ? 25 : 12;
            const { hand, deck } = drawCards(player, 2); // 2 battle cards
            player.hand = hand;
            player.deck = deck;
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
