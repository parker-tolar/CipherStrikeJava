
// @/lib/card-ability-resolver.ts
'use server';

import type { GameState, GameCardData, PlayerState, MinionState } from '@/lib/types';
import { ALL_CARDS } from './initial-cards';
import { cloneDeep } from 'lodash';

/**
 * Draws a specified number of cards from a player's deck to their hand.
 * This is a helper function and does not modify the state directly, but returns the new hand and deck.
 */
function drawCards(player: PlayerState, amount: number, type: 'battle' | 'survival' | 'any' = 'any'): { hand: GameCardData[], deck: GameCardData[] } {
    // In this implementation, we don't have separate decks, so we draw from the main deck.
    // This can be expanded later if survival/battle decks are introduced.
    const newCards = player.deck.slice(0, amount);
    const remainingDeck = player.deck.slice(amount);
    const newHand = [...player.hand, ...newCards];
    return { hand: newHand, deck: remainingDeck };
}

interface CardAbilityContext {
  card: GameCardData;
  playerId: string;
  gameState: GameState;
  targetId?: string;
}

export async function resolveCardAbility({
  card,
  playerId,
  gameState,
  targetId,
}: CardAbilityContext): Promise<GameState> {
  const state = cloneDeep(gameState);
  const player = state.players.find(p => p.id === playerId);
  if (!player) return state;

  const getTargetMinion = (): MinionState | undefined => targetId ? state.minions.find(m => m.id === targetId) : undefined;
  const getTargetPlayer = (): PlayerState | undefined => targetId ? state.players.find(p => p.id === targetId) : undefined;
  
  // A helper to damage a single minion and check if it's defeated
  const damageMinion = (minionId: string, amount: number) => {
    const minion = state.minions.find(m => m.id === minionId);
    if (minion) {
      minion.hp -= amount;
    }
  };

  // A helper to damage the titan, respecting veil integrity
  const damageTitan = (amount: number) => {
    if (state.veilIntegrity > 0) {
      state.veilIntegrity = Math.max(0, state.veilIntegrity - amount);
    } else {
      state.titanHP = Math.max(0, state.titanHP - amount);
    }
  };

  console.log(`Resolving card: ${card.name} for player ${player.name}`);

  switch (card.name) {
    // GREEN CARDS
    case "Genesis Flow":
      // This is complex and involves casting other cards. For now, let's simplify.
      // Simple version: just gain EE for damage dealt this turn (if we tracked that)
      // For now: just gain 2 empty EE
      player.eeMax += 2;
      player.currentEE += 2;
      break;
    case "Non-renewable Energy":
      player.eeMax = Math.max(0, player.eeMax - 2);
      player.currentEE = Math.min(player.currentEE, player.eeMax);
      // Assumes a target is selected for the damage. If not, damage titan.
      const targetMinion_NRE = getTargetMinion();
      if(targetMinion_NRE) damageMinion(targetMinion_NRE.id, 6);
      else damageTitan(6);
      break;
    case "Rejuvinate":
      player.eeMax += 2;
      player.currentEE += 2;
      break;
    case "Flourish":
      state.players.forEach(p => { if(p.isHuman) p.eeMax += 1 });
      const wesnik = state.players.find(p => p.id === 'wesnik');
      if(wesnik) wesnik.cipherHP += 1;
      break;
    case "Thorn Snare":
      const targetMinion_TS = getTargetMinion();
      if(targetMinion_TS) targetMinion_TS.paralyzed = true;
      break;
    case "Cipher Surge":
       // This requires targeting a player to use their ability. Not implemented yet.
       // Simple version: just grant EE.
       state.players.forEach(p => { if(p.cipherHP > 0) p.eeMax += 1; });
      break;
    case "Verdant Decontamination":
      player.eeMax += 1;
      state.minions.forEach(m => damageMinion(m.id, 2));
      break;
    case "Verdant Fury":
      const targetMinion_VF = getTargetMinion();
      if(targetMinion_VF) damageMinion(targetMinion_VF.id, 5);
      else damageTitan(5);
      state.corePower += 5;
      break;
    case "Power Cell Research":
      const activeCiphers_PCR = state.players.filter(p => p.isHuman && p.cipherHP > 0).length;
      state.players.forEach(p => { if(p.isHuman) p.eeMax += 1; });
      player.eeMax += activeCiphers_PCR;
      break;
    case "Reroute Power":
        // This is X cost, user would decide. Not implemented.
        // Let's assume they spend all current EE for now.
        state.corePower += player.currentEE;
        player.currentEE = 0;
      break;
    case "Power Experiment":
        // Another X cost card.
        const x_PE = player.currentEE;
        player.currentEE = 0;
        state.corePower += x_PE;
        player.cipherHP += x_PE;
        break;
    case "Research Dividends":
        player.eeMax += 3;
        const targetMinion_RD = getTargetMinion();
        if(targetMinion_RD) targetMinion_RD.paralyzed = true;
        break;
    case "Energy Surplus":
        const targetPlayer_ES = getTargetPlayer();
        if(targetPlayer_ES) {
            targetPlayer_ES.eeMax += player.currentEE;
            player.currentEE = 0;
        }
      break;

    // RED CARDS
    case "Warp Zone":
        const targetMinion_WZ = getTargetMinion();
        if(targetMinion_WZ) {
            state.minions = state.minions.filter(m => m.id !== targetMinion_WZ.id);
        }
        // Draw 2, discard 1 needs UI interaction. For now, just draw 1.
        const { hand: hand_WZ, deck: deck_WZ } = drawCards(player, 1, 'survival');
        player.hand = hand_WZ;
        player.deck = deck_WZ;
      break;
    case "Political Disagreement":
        state.players.forEach(p => { if(p.cipherHP > 0) p.cipherHP -=1; });
        state.corePower = Math.max(0, state.corePower - 10);
        state.minions.forEach(m => damageMinion(m.id, 4));
        const { hand: hand_PD, deck: deck_PD } = drawCards(player, 1, 'battle');
        player.hand = hand_PD;
        player.deck = deck_PD;
        break;
    case "Plasma Bindings":
        state.minions.forEach(m => {
            damageMinion(m.id, 1);
            m.paralyzed = true;
        });
        // Draw and discard needs UI.
        break;
    case "Welding Accident":
        const roll_WA = Math.floor(Math.random() * 6) + 1;
        state.minions.slice(0, 3).forEach(m => damageMinion(m.id, roll_WA));
        state.corePower = Math.max(0, state.corePower - 10);
        break;
    case "Alloy Smelting":
        state.players.forEach(p => {
            if(p.cipherHP > 0) {
                p.cipherHP += 2;
                state.corePower = Math.max(0, state.corePower - 2);
            }
        });
        // Draw and discard needs UI.
        break;
    case "Geothermic Static":
        let destroyedCount_GS = 0;
        state.minions.forEach(m => {
            const hpBefore = m.hp;
            damageMinion(m.id, 3);
            if(hpBefore > 0 && m.hp <= 0) destroyedCount_GS++;
        });
        const { hand: hand_GS, deck: deck_GS } = drawCards(player, destroyedCount_GS, 'battle');
        player.hand = hand_GS;
        player.deck = deck_GS;
        break;
    case "Fusion Augmentation":
        state.players.forEach(p => { if(p.cipherHP > 0) p.cipherHP += 3; });
        state.corePower = Math.max(0, state.corePower - 5);
        const { hand: hand_FA, deck: deck_FA } = drawCards(player, 1, 'survival');
        player.hand = hand_FA;
        player.deck = deck_FA;
        break;
    case "Meteor Shower":
        // X is undefined. Let's say X is current EE.
        const damage_MS = player.currentEE;
        state.minions.forEach(m => damageMinion(m.id, damage_MS));
        damageTitan(damage_MS);
        const { hand: hand_MS, deck: deck_MS } = drawCards(player, 1, 'battle');
        player.hand = hand_MS;
        player.deck = deck_MS;
        break;
    case "Exhaust Burst":
        damageTitan(5); // 5% veil -> 5 damage
        const { hand: hand_EB, deck: deck_EB } = drawCards(player, 2, 'survival');
        player.hand = hand_EB;
        player.deck = deck_EB;
        // Discard needs UI
        break;

    // BLUE CARDS
    case "Temporal Guard":
        // Block next psychic attack - needs a player status effect.
        // player.effects.push('psychic_shield');
        break;
    case "Future Circuitry":
        const { hand: hand_FC, deck: deck_FC } = drawCards(player, 3); // 2 survival, 1 battle
        player.hand = hand_FC;
        player.deck = deck_FC;
        break;
    case "Temporal Displacement":
        const targetMinion_TD = getTargetMinion();
        if(targetMinion_TD) targetMinion_TD.positionIndex = Math.max(0, targetMinion_TD.positionIndex - 1);
        const { hand: hand_TD, deck: deck_TD } = drawCards(player, 1, 'survival');
        player.hand = hand_TD;
        player.deck = deck_TD;
        break;
    case "Rapid Cooling":
        const targetMinion_RC = getTargetMinion();
        if(targetMinion_RC) targetMinion_RC.paralyzed = true;
        const { hand: hand_RC, deck: deck_RC } = drawCards(player, 1, 'battle');
        player.hand = hand_RC;
        player.deck = deck_RC;
        break;
    case "Chronosurge":
    case "Chronoshield": // They have same effect in data
        state.players.forEach(p => { if(p.id !== player.id && p.isHuman) p.eeMax += 1; });
        const { hand: hand_CS, deck: deck_CS } = drawCards(player, 2, 'survival');
        player.hand = hand_CS;
        player.deck = deck_CS;
        // Extra turn is complex, skipping for now.
        break;
    case "Temporal Paradox":
        // Discard 2 cards needs UI. Then apply effect.
        // state.effects.push({ type: 'damage_boost', amount: 2, turns: 1, player_ids: 'all' });
        break;
    case "Projection Model":
        const { hand: hand_PM, deck: deck_PM } = drawCards(player, 4); // 2 battle, 2 survival
        player.hand = hand_PM;
        player.deck = deck_PM;
        const targetMinion_PM = getTargetMinion();
        if(targetMinion_PM) damageMinion(targetMinion_PM.id, 3);
        else damageTitan(3);
        break;
    case "Ctrl+C/Ctrl+V":
        // Needs tracking of played cards this turn. Complex.
        const { hand: hand_CCV, deck: deck_CCV } = drawCards(player, 1, 'survival');
        player.hand = hand_CCV;
        player.deck = deck_CCV;
        break;
    case "Temporal Strike":
        const targetMinion_TSK = getTargetMinion();
        if(targetMinion_TSK) damageMinion(targetMinion_TSK.id, 7);
        else damageTitan(7);
        state.minions.slice(0, 7).forEach(m => m.positionIndex = Math.max(0, m.positionIndex - 2));
        break;
    
    // WHITE CARDS
    case "Urana’s Protection":
        // Shielding needs a status effect on the player.
        // player.shields.push({ amount: 2, source: card.id });
        break;
    case "Urana’s Phalanx":
        // Shield Urana and another player.
        // const uranaPlayer = state.players.find(p => p.id === 'urana');
        // if(uranaPlayer) uranaPlayer.shields.push({ amount: 4, source: card.id });
        // const targetPlayer = getTargetPlayer();
        // if(targetPlayer) targetPlayer.shields.push({ amount: 4, source: card.id });
        break;
    case "EMP":
        damageTitan(10); // 10% veil -> 10 damage
        state.players.forEach(p => { if(p.isHuman) p.eeMax += 1; });
        break;
    case "Stress Test":
        // Activate another cipher's ability requires targeting and resolving another ability. Complex.
        break;
    case "EMP MKII":
        // X is undefined.
        damageTitan(20);
        break;
    case "Security Protocol":
        // Shield target cipher.
        const targetPlayer_SP = getTargetPlayer();
        // if(targetPlayer_SP) targetPlayer_SP.shields.push({ amount: 'full', source: card.id });
        const { hand: hand_SP, deck: deck_SP } = drawCards(player, 2, 'survival');
        player.hand = hand_SP;
        player.deck = deck_SP;
        break;
    case "Radiation Blast":
        let damageDealt_RB = 0;
        state.minions.forEach(m => {
            damageMinion(m.id, 3);
            damageDealt_RB += 3;
        });
        damageTitan(3);
        damageDealt_RB += 3;
        state.corePower += damageDealt_RB;
        break;
    case "Light of Clarity":
        // Activate all ciphers' +1 ability. Complex.
        break;
    case "Routine Maintenance":
        const roll_RM = Math.floor(Math.random() * 6) + 1;
        const activeCiphers_RM = state.players.filter(p => p.isHuman && p.cipherHP > 0).length;
        state.corePower += roll_RM * activeCiphers_RM;
        const { hand: hand_RM, deck: deck_RM } = drawCards(player, 1, 'survival');
        player.hand = hand_RM;
        player.deck = deck_RM;
        break;
    case "Frequency Clarity":
        // Allow two abilities next turn needs status effect.
        const { hand: hand_FCL, deck: deck_FCL } = drawCards(player, 2); // 1 survival, 1 battle
        player.hand = hand_FCL;
        player.deck = deck_FCL;
        break;
    case "Planned Maintenance":
        state.corePower += 10;
        break;
    case "Patent Approval":
        state.corePower += 5;
        player.eeMax += 2;
        break;
    
    // Infusion cards are complex and involve knowledge checks, which are not implemented for cards yet.
    // They will be skipped for now.
    case "Blue Infusion":
    case "Green Infusion":
    case "Red Infusion":
    case "White Infusion":
        console.log(`Infusion card '${card.name}' played, but logic is not yet implemented.`);
        break;

    default:
      console.warn(`Card ability not implemented: ${card.name}`);
      break;
  }
  
  // Filter out defeated minions after ability resolution
  const newlyDefeatedMinions = state.minions.filter(m => m.hp <= 0).length - gameState.minions.filter(m => m.hp <= 0).length;
  if (newlyDefeatedMinions > 0) {
      const integrityLoss = newlyDefeatedMinions * 5; // e.g. 5 integrity per minion
      state.veilIntegrity = Math.max(0, state.veilIntegrity - integrityLoss);
  }

  state.minions = state.minions.filter(m => m.hp > 0);

  return state;
}
