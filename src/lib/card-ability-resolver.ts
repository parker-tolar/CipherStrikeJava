// @/lib/card-ability-resolver.ts
'use server';

import type { GameState, GameCardData, PlayerState, MinionState } from '@/lib/types';
import { cloneDeep } from 'lodash';
import { GameLogger } from './game-logger';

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

interface CardAbilityContext {
  card: GameCardData;
  playerId: string;
  gameState: GameState;
  targetId?: string;
  isNestedCall?: boolean;
  logger?: GameLogger; // Logger is optional, will be created if not provided
}

export async function resolveCardAbility({
  card,
  playerId,
  gameState,
  targetId,
  isNestedCall = false,
  logger: providedLogger
}: CardAbilityContext): Promise<GameState> {
  const logger = providedLogger || new GameLogger();
  const initialState = cloneDeep(gameState);
  const state = cloneDeep(gameState);

  const player = state.players.find(p => p.id === playerId);
  if (!player) return state;

  if (!isNestedCall) {
    logger.log('🃏', `Player ${player.name} plays '${card.name}'${targetId ? ` on target ${targetId}`: ''}.`);
    logger.group();
  } else {
    logger.log('✨', `Genesis Flow casts: '${card.name}'`);
    logger.group();
  }

  const getTargetMinion = (): MinionState | undefined => targetId ? state.minions.find(m => m.id === targetId) : undefined;
  const getTargetPlayer = (): PlayerState | undefined => targetId ? state.players.find(p => p.id === targetId) : undefined;
  
  // A helper to damage a single minion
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
      if (state.veilIntegrity <= 0) {
        state.veilTargetable = true;
      }
    } else {
      state.titanHP = Math.max(0, state.titanHP - amount);
    }
  };

  switch (card.name) {
    // --- GREEN CARDS ---
     case "Genesis Flow":
      const cardsToCast = player.deck.slice(0, 3);
      player.deck = player.deck.slice(3); // Consume the cards
      for (const cardToCast of cardsToCast) {
          await resolveCardAbility({
              card: cardToCast,
              playerId,
              gameState: state,
              logger,
              isNestedCall: true,
          });
      }
      break;
    case "Non-renewable Energy":
      player.eeMax = Math.max(0, player.eeMax - 2);
      player.currentEE = Math.min(player.currentEE, player.eeMax);
      damageTitan(6);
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
       state.players.forEach(p => { if(p.cipherHP > 0) p.eeMax += 1; });
      break;
    case "Verdant Decontamination":
      player.eeMax += 1;
      state.minions.forEach(m => damageMinion(m.id, 2));
      break;
    case "Verdant Fury":
      damageTitan(5);
      state.corePower += 5;
      break;
    case "Power Cell Research":
      const activeCiphers_PCR = state.players.filter(p => p.isHuman && p.cipherHP > 0).length;
      state.players.forEach(p => { if(p.isHuman) p.eeMax += 1; });
      player.eeMax += activeCiphers_PCR;
      break;
    case "Reroute Power":
        state.corePower += player.currentEE;
        player.currentEE = 0;
      break;
    case "Power Experiment":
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

    // --- RED CARDS ---
    case "Warp Zone":
        const targetMinion_WZ = getTargetMinion();
        if(targetMinion_WZ) {
            state.minions = state.minions.filter(m => m.id !== targetMinion_WZ.id);
        }
        const { hand: hand_WZ, deck: deck_WZ } = drawCards(player, 1);
        player.hand = hand_WZ;
        player.deck = deck_WZ;
      break;
    case "Political Disagreement":
        state.players.forEach(p => { if(p.cipherHP > 0) p.cipherHP -=1; });
        state.corePower = Math.max(0, state.corePower - 10);
        state.minions.forEach(m => damageMinion(m.id, 4));
        const { hand: hand_PD, deck: deck_PD } = drawCards(player, 1);
        player.hand = hand_PD;
        player.deck = deck_PD;
        break;
    case "Plasma Bindings":
        state.minions.forEach(m => {
            damageMinion(m.id, 1);
            m.paralyzed = true;
        });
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
        break;
    case "Geothermic Static":
        state.minions.forEach(m => damageMinion(m.id, 3));
        // We'll calculate defeated minions after the switch
        break;
    case "Fusion Augmentation":
        state.players.forEach(p => { if(p.cipherHP > 0) p.cipherHP += 3; });
        state.corePower = Math.max(0, state.corePower - 5);
        const { hand: hand_FA, deck: deck_FA } = drawCards(player, 1);
        player.hand = hand_FA;
        player.deck = deck_FA;
        break;
    case "Meteor Shower":
        const damage_MS = player.currentEE;
        state.minions.forEach(m => damageMinion(m.id, damage_MS));
        damageTitan(damage_MS);
        const { hand: hand_MS, deck: deck_MS } = drawCards(player, 1);
        player.hand = hand_MS;
        player.deck = deck_MS;
        break;
    case "Exhaust Burst":
        damageTitan(5);
        const { hand: hand_EB, deck: deck_EB } = drawCards(player, 2);
        player.hand = hand_EB;
        player.deck = deck_EB;
        break;

    // --- BLUE CARDS ---
    case "Temporal Guard":
      // Needs status effect system
      break;
    case "Future Circuitry":
        const { hand: hand_FC, deck: deck_FC } = drawCards(player, 3);
        player.hand = hand_FC;
        player.deck = deck_FC;
        break;
    case "Temporal Displacement":
        const targetMinion_TD = getTargetMinion();
        if(targetMinion_TD) targetMinion_TD.positionIndex = Math.max(0, targetMinion_TD.positionIndex - 1);
        const { hand: hand_TD, deck: deck_TD } = drawCards(player, 1);
        player.hand = hand_TD;
        player.deck = deck_TD;
        break;
    case "Rapid Cooling":
        const targetMinion_RC = getTargetMinion();
        if(targetMinion_RC) targetMinion_RC.paralyzed = true;
        const { hand: hand_RC, deck: deck_RC } = drawCards(player, 1);
        player.hand = hand_RC;
        player.deck = deck_RC;
        break;
    case "Chronosurge":
    case "Chronoshield":
        state.players.forEach(p => { if(p.id !== player.id && p.isHuman) p.eeMax += 1; });
        const { hand: hand_CS, deck: deck_CS } = drawCards(player, 2);
        player.hand = hand_CS;
        player.deck = deck_CS;
        break;
    case "Temporal Paradox":
      // Needs status effect system
      break;
    case "Projection Model":
        const { hand: hand_PM, deck: deck_PM } = drawCards(player, 4);
        player.hand = hand_PM;
        player.deck = deck_PM;
        damageTitan(3);
        break;
    case "Ctrl+C/Ctrl+V":
        const { hand: hand_CCV, deck: deck_CCV } = drawCards(player, 1);
        player.hand = hand_CCV;
        player.deck = deck_CCV;
        break;
    case "Temporal Strike":
        damageTitan(7);
        state.minions.slice(0, 7).forEach(m => m.positionIndex = Math.max(0, m.positionIndex - 2));
        break;
    
    // --- WHITE CARDS ---
    case "Urana’s Protection":
      // Needs status effect system for shields
      break;
    case "Urana’s Phalanx":
      // Needs status effect system for shields
      break;
    case "EMP":
        damageTitan(10);
        state.players.forEach(p => { if(p.isHuman) p.eeMax += 1; });
        break;
    case "Stress Test":
      // Needs ability to call other abilities
      break;
    case "EMP MKII":
        damageTitan(20);
        break;
    case "Security Protocol":
        const { hand: hand_SP, deck: deck_SP } = drawCards(player, 2);
        player.hand = hand_SP;
        player.deck = deck_SP;
        break;
    case "Radiation Blast":
        state.minions.forEach(m => {
            damageMinion(m.id, 3);
        });
        damageTitan(3);
        break;
    case "Light of Clarity":
      // Needs ability to call other abilities
      break;
    case "Routine Maintenance":
        const roll_RM = Math.floor(Math.random() * 6) + 1;
        const activeCiphers_RM = state.players.filter(p => p.isHuman && p.cipherHP > 0).length;
        state.corePower += roll_RM * activeCiphers_RM;
        const { hand: hand_RM, deck: deck_RM } = drawCards(player, 1);
        player.hand = hand_RM;
        player.deck = deck_RM;
        break;
    case "Frequency Clarity":
        const { hand: hand_FCL, deck: deck_FCL } = drawCards(player, 2);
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

    // --- Infusion Cards ---
    case "Blue Infusion":
    case "Green Infusion":
    case "Red Infusion":
    case "White Infusion":
        logger.log('ℹ️', `Infusion card '${card.name}' played, but logic is not yet implemented.`);
        break;

    default:
      logger.warn(`Card ability not implemented: ${card.name}`);
      break;
  }
  
  // Post-ability resolution logic
  const originalMinions = initialState.minions;

  // Log consequences
  logger.logStateChanges(initialState, state);

  // Filter out defeated minions
  state.minions = state.minions.filter(m => m.hp > 0);
  
  const newlyDefeatedCount = originalMinions.filter(om => om.hp > 0).length - state.minions.length;
  if (newlyDefeatedCount > 0) {
      if (card.name === 'Geothermic Static') {
          const { hand, deck } = drawCards(player, newlyDefeatedCount);
          player.hand = hand;
          player.deck = deck;
          logger.log('🃏', `${player.name} draws ${newlyDefeatedCount} card(s) from Geothermic Static.`);
      }
      const integrityLoss = newlyDefeatedCount * 5;
      if (integrityLoss > 0) {
        state.veilIntegrity = Math.max(0, state.veilIntegrity - integrityLoss);
        logger.log('🛡️', `Veil Integrity decreases by ${integrityLoss} due to defeated minions.`);
        if (state.veilIntegrity <= 0 && initialState.veilIntegrity > 0) {
            state.veilTargetable = true;
            logger.log('🎯', 'Veil has been breached! The Titan is now targetable.');
        }
      }
  }

  logger.groupEnd();
  return state;
}
