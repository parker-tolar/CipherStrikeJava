// @/lib/card-ability-resolver.ts
'use server';

import type { GameState, GameCardData, PlayerState, MinionState, CardAbilityContext } from '@/lib/types';
import { cloneDeep } from 'lodash';
import { resolveCipherAbility } from './cipher-ability-resolver';

// --- Helper Functions ---

/**
 * Draws a specified number of cards from a player's deck to their hand.
 * Returns the updated hand and deck for the player.
 */
function drawCards(player: PlayerState, amount: number): { hand: GameCardData[], deck: GameCardData[] } {
    const newCards = player.deck.slice(0, amount);
    const remainingDeck = player.deck.slice(amount);
    const newHand = [...player.hand, ...newCards];
    return { hand: newHand, deck: remainingDeck };
}

/**
 * Gets a target minion from the game state if the targetId is valid.
 */
function getTargetMinion(state: GameState, targetId?: string): MinionState | undefined {
    if (!targetId) return undefined;
    return state.minions.find(m => m.id === targetId);
}

/**
 * Gets a target player from the game state if the targetId is valid.
 */
function getTargetPlayer(state: GameState, targetId?: string): PlayerState | undefined {
  if (!targetId) return undefined;
  return state.players.find(p => p.id === targetId);
}

/**
 * Deals damage to a specific minion.
 */
function damageMinion(state: GameState, minionId: string, amount: number): void {
    const minion = state.minions.find(m => m.id === minionId);
    if (minion) {
      minion.hp -= amount;
    }
}

/**
 * Deals damage to the Titan's Veil or HP directly.
 */
function damageTitan(state: GameState, amount: number): void {
    if (state.veilIntegrity > 0) {
      state.veilIntegrity = Math.max(0, state.veilIntegrity - amount);
    } else {
      state.titanHP = Math.max(0, state.titanHP - amount);
    }
    if (state.veilIntegrity <= 0) {
        state.veilTargetable = true;
    }
}

/**
 * Placeholder for handling infusion card effects.
 */
async function resolveInfusionEffect(card: GameCardData, player: PlayerState, gameState: GameState, passedCheck: boolean): Promise<GameState> {
    console.log(`Infusion card '${card.name}' played by ${player.name}. Knowledge check passed: ${passedCheck}`);
    // In a real implementation, this would parse card.description and apply win/loss effects.
    return gameState;
}

// --- Card Effect Handlers ---

async function handleGenesisFlow({ card, playerId, gameState, isNestedCall }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const cardsToCast = player.deck.slice(0, 3);
    player.deck = player.deck.slice(3); // Consume the cards

    for (const cardToCast of cardsToCast) {
      // It's important to await each resolution as it may affect the state for the next card
      const nextState = await resolveCardAbility({
          card: cardToCast,
          playerId,
          gameState: state,
          isNestedCall: true,
      });
      // Update state for the next iteration
      Object.assign(state, nextState);
    }
    return state;
}

async function handleNonRenewableEnergy({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    player.eeMax = Math.max(0, player.eeMax - 2);
    player.currentEE = Math.min(player.currentEE, player.eeMax);
    damageTitan(state, 6);
    return state;
}

async function handleRejuvinate({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    player.eeMax += 2;
    player.currentEE += 2;
    return state;
}

async function handleFlourish({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.players.forEach(p => { if (p.isHuman) p.eeMax += 1 });
    const wesnik = state.players.find(p => p.id === 'wesnik');
    if (wesnik) wesnik.cipherHP += 1;
    return state;
}

async function handleThornSnare({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const targetMinion = getTargetMinion(state, targetId);
    if (targetMinion) targetMinion.paralyzed = true;
    return state;
}

async function handleCipherSurge({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.players.forEach(p => { if (p.cipherHP > 0) p.eeMax += 1; });
    return state;
}

async function handleVerdantDecontamination({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    
    player.eeMax += 1;
    state.minions.forEach(m => damageMinion(state, m.id, 2));
    return state;
}

async function handleVerdantFury({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    damageTitan(state, 5);
    state.corePower += 5;
    return state;
}

async function handlePowerCellResearch({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const activeCiphers = state.players.filter(p => p.isHuman && p.cipherHP > 0).length;
    state.players.forEach(p => { if (p.isHuman) p.eeMax += 1; });
    player.eeMax += activeCiphers;
    return state;
}

async function handleReroutePower({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    state.corePower += player.currentEE;
    player.currentEE = 0;
    return state;
}

async function handlePowerExperiment({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const x = player.currentEE;
    player.currentEE = 0;
    state.corePower += x;
    player.cipherHP += x;
    return state;
}

async function handleResearchDividends({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    player.eeMax += 3;
    const targetMinion = getTargetMinion(state, targetId);
    if (targetMinion) targetMinion.paralyzed = true;
    return state;
}

async function handleEnergySurplus({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    const targetPlayer = getTargetPlayer(state, targetId);
    if (player && targetPlayer) {
        targetPlayer.eeMax += player.currentEE;
        player.currentEE = 0;
    }
    return state;
}

async function handleWarpZone({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    
    const targetMinion = getTargetMinion(state, targetId);
    if (targetMinion) {
        state.minions = state.minions.filter(m => m.id !== targetMinion.id);
    }
    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handlePoliticalDisagreement({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    state.players.forEach(p => { if (p.cipherHP > 0) p.cipherHP -= 1; });
    state.corePower = Math.max(0, state.corePower - 10);
    state.minions.forEach(m => damageMinion(state, m.id, 4));
    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handlePlasmaBindings({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.minions.forEach(m => {
        damageMinion(state, m.id, 1);
        m.paralyzed = true;
    });
    return state;
}

async function handleWeldingAccident({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const roll = Math.floor(Math.random() * 6) + 1;
    state.minions.slice(0, 3).forEach(m => damageMinion(state, m.id, roll));
    state.corePower = Math.max(0, state.corePower - 10);
    return state;
}

async function handleAlloySmelting({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.players.forEach(p => {
        if (p.cipherHP > 0) {
            p.cipherHP += 2;
            state.corePower = Math.max(0, state.corePower - 2);
        }
    });
    return state;
}

async function handleGeothermicStatic({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const initialMinionCount = state.minions.length;
    state.minions.forEach(m => damageMinion(state, m.id, 3));
    const defeatedCount = initialMinionCount - state.minions.filter(m => m.hp > 0).length;
    
    if (defeatedCount > 0) {
        const { hand, deck } = drawCards(player, defeatedCount);
        player.hand = hand;
        player.deck = deck;
    }
    return state;
}

async function handleFusionAugmentation({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    state.players.forEach(p => { if (p.cipherHP > 0) p.cipherHP += 3; });
    state.corePower = Math.max(0, state.corePower - 5);
    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleMeteorShower({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const damage = player.currentEE;
    state.minions.forEach(m => damageMinion(state, m.id, damage));
    damageTitan(state, damage);
    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleExhaustBurst({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    
    damageTitan(state, 5);
    const { hand, deck } = drawCards(player, 2);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleFutureCircuitry({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const { hand, deck } = drawCards(player, 3);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleTemporalDisplacement({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const targetMinion = getTargetMinion(state, targetId);
    if (targetMinion) targetMinion.positionIndex = Math.max(0, targetMinion.positionIndex - 1);
    
    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleRapidCooling({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const targetMinion = getTargetMinion(state, targetId);
    if (targetMinion) targetMinion.paralyzed = true;

    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleChronoSurgeOrShield({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    state.players.forEach(p => { if (p.id !== playerId && p.isHuman) p.eeMax += 1; });
    const { hand, deck } = drawCards(player, 2);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleProjectionModel({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const { hand, deck } = drawCards(player, 4);
    player.hand = hand;
    player.deck = deck;
    damageTitan(state, 3);
    return state;
}

async function handleCtrlCCtrlV({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    // Note: Actual card duplication logic is complex and not implemented.
    // This just draws a card as a placeholder effect.
    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleTemporalStrike({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    damageTitan(state, 7);
    state.minions.slice(0, 7).forEach(m => m.positionIndex = Math.max(0, m.positionIndex - 2));
    return state;
}

async function handleUranasProtection({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    // "Urana's Protection" implies the card is played by Urana's player, targeting themselves.
    const uranaPlayer = state.players.find(p => p.id === 'urana');
    if (uranaPlayer) {
        uranaPlayer.bonusHealth = (uranaPlayer.bonusHealth || 0) + 2;
    }
    return state;
}

async function handleUranasPhalanx({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const uranaPlayer = state.players.find(p => p.id === 'urana');
    const targetPlayer = getTargetPlayer(state, targetId);

    if (uranaPlayer) {
        uranaPlayer.bonusHealth = (uranaPlayer.bonusHealth || 0) + 4;
    }
    if (targetPlayer) {
        targetPlayer.bonusHealth = (targetPlayer.bonusHealth || 0) + 4;
    }
    return state;
}

async function handleStressTest({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const targetPlayer = getTargetPlayer(state, targetId);
    if (!targetPlayer) return state;

    // Trigger the target player's -X ability (assuming abilityIndex 1 or 2 are the -X ones)
    // We'll arbitrarily choose the first -X ability (index 1)
    return await resolveCipherAbility({
        playerId: targetPlayer.id,
        isAscended: targetPlayer.cipherAscended,
        abilityIndex: 1, // Assuming this is a -X ability
        gameState: state,
        ignoreCost: true, // The card says "without losing X HP"
    });
}


async function handleEMP({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    damageTitan(state, 10);
    state.players.forEach(p => { if (p.isHuman) p.eeMax += 1; });
    return state;
}

async function handleEMPMKII({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    damageTitan(state, 20);
    return state;
}

async function handleSecurityProtocol({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    // Shielding the player who played the card for now.
    player.bonusHealth = (player.bonusHealth || 0) + 5; // Shield amount not specified, using 5.
    const { hand, deck } = drawCards(player, 2);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleRadiationBlast({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.minions.forEach(m => damageMinion(state, m.id, 3));
    damageTitan(state, 3);
    return state;
}

async function handleRoutineMaintenance({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const roll = Math.floor(Math.random() * 6) + 1;
    const activeCiphers = state.players.filter(p => p.isHuman && p.cipherHP > 0).length;
    state.corePower += roll * activeCiphers;
    const { hand, deck } = drawCards(player, 1);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handleFrequencyClarity({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    // Note: Allowing two abilities is complex and not implemented.
    const { hand, deck } = drawCards(player, 2);
    player.hand = hand;
    player.deck = deck;
    return state;
}

async function handlePlannedMaintenance({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.corePower += 10;
    return state;
}

async function handlePatentApproval({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    state.corePower += 5;
    player.eeMax += 2;
    return state;
}

// --- Card Effects Map ---

const cardEffectsMap: Record<string, (ctx: CardAbilityContext) => Promise<GameState>> = {
  // Green Cards
  "Genesis Flow": handleGenesisFlow,
  "Non-renewable Energy": handleNonRenewableEnergy,
  "Rejuvinate": handleRejuvinate,
  "Flourish": handleFlourish,
  "Thorn Snare": handleThornSnare,
  "Cipher Surge": handleCipherSurge,
  "Verdant Decontamination": handleVerdantDecontamination,
  "Verdant Fury": handleVerdantFury,
  "Power Cell Research": handlePowerCellResearch,
  "Reroute Power": handleReroutePower,
  "Power Experiment": handlePowerExperiment,
  "Research Dividends": handleResearchDividends,
  "Energy Surplus": handleEnergySurplus,
  // Red Cards
  "Warp Zone": handleWarpZone,
  "Political Disagreement": handlePoliticalDisagreement,
  "Plasma Bindings": handlePlasmaBindings,
  "Welding Accident": handleWeldingAccident,
  "Alloy Smelting": handleAlloySmelting,
  "Geothermic Static": handleGeothermicStatic,
  "Fusion Augmentation": handleFusionAugmentation,
  "Meteor Shower": handleMeteorShower,
  "Exhaust Burst": handleExhaustBurst,
  // Blue Cards
  "Temporal Guard": async (ctx) => ctx.gameState, // Placeholder
  "Future Circuitry": handleFutureCircuitry,
  "Temporal Displacement": handleTemporalDisplacement,
  "Rapid Cooling": handleRapidCooling,
  "Chronosurge": handleChronoSurgeOrShield,
  "Chronoshield": handleChronoSurgeOrShield,
  "Temporal Paradox": async (ctx) => ctx.gameState, // Placeholder
  "Projection Model": handleProjectionModel,
  "Ctrl+C/Ctrl+V": handleCtrlCCtrlV,
  "Temporal Strike": handleTemporalStrike,
  // White Cards
  "Urana’s Protection": handleUranasProtection,
  "Urana’s Phalanx": handleUranasPhalanx,
  "EMP": handleEMP,
  "Stress Test": handleStressTest, 
  "EMP MKII": handleEMPMKII,
  "Security Protocol": handleSecurityProtocol,
  "Radiation Blast": handleRadiationBlast,
  "Light of Clarity": async (ctx) => ctx.gameState, // Placeholder
  "Routine Maintenance": handleRoutineMaintenance,
  "Frequency Clarity": handleFrequencyClarity,
  "Planned Maintenance": handlePlannedMaintenance,
  "Patent Approval": handlePatentApproval,
};


// --- Main Resolver ---

export async function resolveCardAbility(context: CardAbilityContext): Promise<GameState> {
  const { card, playerId, gameState, targetId, isNestedCall } = context;
  const player = gameState.players.find(p => p.id === playerId);

  if (!player) return gameState;
  
  // Handle infusions separately
  if (card.type === 'Infusion') {
    // In a real implementation, this would involve a knowledge check.
    const passedCheck = Math.random() > 0.5; 
    return await resolveInfusionEffect(card, player, gameState, passedCheck);
  }

  // Use the map to find the correct handler
  const handler = cardEffectsMap[card.name];
  if (handler) {
    const newState = await handler({ card, playerId, gameState, targetId, isNestedCall });
    // Final cleanup of defeated minions
    newState.minions = newState.minions.filter(m => m.hp > 0);
    return newState;
  }

  console.warn(`Card ability not implemented: ${card.name}`);
  return gameState;
}
