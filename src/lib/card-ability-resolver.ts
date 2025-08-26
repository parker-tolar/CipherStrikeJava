
// @/lib/card-ability-resolver.ts
'use server';

import type { GameState, GameCardData, PlayerState, MinionState, CardAbilityContext } from '@/lib/types';
import { cloneDeep } from 'lodash';
import { resolveCipherAbility } from './cipher-ability-resolver';
import type { GameLogger } from './game-logger';

// --- Helper Functions ---

/**
 * Draws a specified number of cards from a player's deck to their hand.
 * Returns the updated hand and deck for the player.
 */
function drawCards(player: PlayerState, amount: number, deckType: 'battleDeck' | 'survivalDeck'): { hand: GameCardData[], deck: GameCardData[] } {
    const deck = player[deckType];
    const newCards = deck.slice(0, amount);
    const remainingDeck = deck.slice(amount);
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

function damageTarget(targetId: string, amount: number, gameState: GameState): void {
    if (getTargetMinion(gameState, targetId)) {
      damageMinion(gameState, targetId, amount);
    } else if (targetId === 'titan-core') {
      damageTitan(gameState, amount);
    }
}

// Minimal default infusion resolver so nested casts always do *something*.
// Later: parse "Win:" / "Loss:" from description and branch per color.
async function resolveInfusionEffect(card: GameCardData, player: PlayerState, gameState: GameState, passedCheck: boolean): Promise<GameState> {
  const state = cloneDeep(gameState);

  if (passedCheck) {
    // Small global tempo bump on win
    state.corePower = Math.min(999, state.corePower + 2);
    // Nudge Titan (through veil if present) so it’s visible in logs
    damageTitan(state, 2);
  } else {
    // Small penalty: drain EE and chip a random friendly cipher a bit
    player.currentEE = Math.max(0, player.currentEE - 2);
    const ally = state.players.find(p => p.id !== player.id);
    if (ally) ally.cipherHP = Math.max(0, ally.cipherHP - 1);
  }

  return state;
}

// --- Card Effect Handlers ---

async function handleGenesisFlow({ card, playerId, gameState, logger }: CardAbilityContext): Promise<GameState> {
    let finalState = cloneDeep(gameState);
    const player = finalState.players.find(p => p.id === playerId);
    if (!player) return finalState;

    const cardsToCast = player.battleDeck.slice(0, 3);
    player.battleDeck = player.battleDeck.slice(3); // Consume the cards

    logger.group();
    for (const cardToCast of cardsToCast) {
      // It's important to await each resolution as it may affect the state for the next card
      const nextState = await resolveCardAbility({
          card: cardToCast,
          playerId,
          // Pass the most recent state to the next resolution
          gameState: finalState,
          isNestedCall: true,
          logger,
      });
      // Update state for the next iteration by creating a deep clone
      finalState = cloneDeep(nextState);
    }
    logger.groupEnd();
    return finalState;
}

// Non-renewable Energy: destroy 2 EE cells, then deal 6 to a minion or titan
async function handleNonRenewableEnergy({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
  const state = cloneDeep(gameState);
  const player = state.players.find(p => p.id === playerId);
  if (!player) return state;

  // Destroy two EE cells
  player.eeMax = Math.max(0, player.eeMax - 2);
  player.currentEE = Math.min(player.currentEE, player.eeMax);

  // If caller provided a minion target, hit it; otherwise hit Titan/Veil
  if (targetId && getTargetMinion(state, targetId)) {
    damageMinion(state, targetId, 6);
  } else {
    damageTitan(state, 6);
  }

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

async function handleCipherSurge({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const playerToBuff = getTargetPlayer(state, targetId) ?? state.players.find(p => p.id === playerId);
    if (!playerToBuff) return state;
    
    // This now correctly triggers the + ability for the target cipher
    await resolveCipherAbility({
        playerId: playerToBuff.id,
        isAscended: playerToBuff.cipherAscended,
        abilityIndex: 0, // We assume the first ability (index 0) is the '+' ability
        gameState: state,
        ignoreCost: false,
        recursionCount: 1, // Prevent infinite loops
    });
    
    state.players.forEach(p => { if (p.isHuman && p.cipherHP > 0) p.eeMax += 1; });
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

async function handleVerdantFury({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    if(targetId) {
        damageTarget(targetId, 5, state);
    }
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
    const { hand, deck } = drawCards(player, 2, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
    // Discard one card logic would need UI interaction, for now just draw 2
    return state;
}

async function handlePoliticalDisagreement({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    // Deal 1 damage to all active Ciphers
    state.players.forEach(p => { if (p.isHuman && p.cipherHP > 0) p.cipherHP -= 1; });
    // Lose 10 core power
    state.corePower = Math.max(0, state.corePower - 10);
    // Deal 4 damage to all minions
    state.minions.forEach(m => damageMinion(state, m.id, 4));
    // Draw a battle card
    const { hand, deck } = drawCards(player, 1, 'battleDeck');
    player.hand = hand;
    player.battleDeck = deck;
    return state;
}

async function handlePlasmaBindings({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    state.minions.forEach(m => {
        damageMinion(state, m.id, 1);
        m.paralyzed = true;
    });
     const { hand, deck } = drawCards(player, 1, 'battleDeck');
    player.hand = hand;
    player.battleDeck = deck;
    // Discard logic not implemented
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
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    state.players.forEach(p => {
        if (p.isHuman && p.cipherHP > 0) {
            p.cipherHP += 2;
            state.corePower = Math.max(0, state.corePower - 2);
        }
    });
    const { hand, deck } = drawCards(player, 1, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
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
        const { hand, deck } = drawCards(player, defeatedCount, 'battleDeck');
        player.hand = hand;
        player.battleDeck = deck;
    }
    return state;
}

async function handleFusionAugmentation({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    state.players.forEach(p => { if (p.isHuman && p.cipherHP > 0) p.cipherHP += 3; });
    state.corePower = Math.max(0, state.corePower - 5);
    const { hand, deck } = drawCards(player, 1, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
    return state;
}

async function handleMeteorShower({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const damage = player.currentEE;
    state.minions.forEach(m => damageMinion(state, m.id, damage));
    damageTitan(state, damage);
    const { hand, deck } = drawCards(player, 1, 'battleDeck');
    player.hand = hand;
    player.battleDeck = deck;
    return state;
}

async function handleExhaustBurst({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    
    damageTitan(state, 5);
    const { hand, deck } = drawCards(player, 2, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
    return state;
}

async function handleFutureCircuitry({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const { hand: sHand, deck: sDeck } = drawCards(player, 2, 'survivalDeck');
    player.hand = sHand;
    player.survivalDeck = sDeck;

    const { hand: bHand, deck: bDeck } = drawCards(player, 1, 'battleDeck');
    player.hand = bHand;
    player.battleDeck = bDeck;
    return state;
}

async function handleTemporalDisplacement({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const targetMinion = getTargetMinion(state, targetId);
    if (targetMinion) targetMinion.positionIndex = Math.max(0, targetMinion.positionIndex - 1);
    
    const { hand, deck } = drawCards(player, 1, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
    return state;
}

async function handleRapidCooling({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const targetMinion = getTargetMinion(state, targetId);
    if (targetMinion) targetMinion.paralyzed = true;

    const { hand, deck } = drawCards(player, 1, 'battleDeck');
    player.hand = hand;
    player.battleDeck = deck;
    return state;
}

async function handleTemporalParadox({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    // Requires discard logic, which is not yet implemented via the UI
    console.log("Temporal Paradox played, but discard logic is not implemented.");
    return gameState;
}


async function handleProjectionModel({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;

    const { hand: sHand, deck: sDeck } = drawCards(player, 2, 'survivalDeck');
    player.hand = sHand;
    player.survivalDeck = sDeck;

    const { hand: bHand, deck: bDeck } = drawCards(player, 2, 'battleDeck');
    player.hand = bHand;
    player.battleDeck = bDeck;

    damageTitan(state, 3);
    return state;
}

async function handleCtrlCCtrlV({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    // Note: Actual card duplication logic is complex and not implemented.
    // This just draws a card as a placeholder effect.
    const { hand, deck } = drawCards(player, 1, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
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

    return await resolveCipherAbility({
        playerId: targetPlayer.id,
        isAscended: targetPlayer.cipherAscended,
        abilityIndex: 1, // Assuming this is the second ability, often a -X ability
        gameState: state,
        ignoreCost: true, 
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
    player.bonusHealth = (player.bonusHealth || 0) + 5; 
    const { hand, deck } = drawCards(player, 2, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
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
    const { hand, deck } = drawCards(player, 1, 'survivalDeck');
    player.hand = hand;
    player.survivalDeck = deck;
    return state;
}

async function handleFrequencyClarity({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (!player) return state;
    // Note: Allowing two abilities is complex and not implemented.
    const { hand: sHand, deck: sDeck } = drawCards(player, 1, 'survivalDeck');
    player.hand = sHand;
    player.survivalDeck = sDeck;
    const { hand: bHand, deck: bDeck } = drawCards(player, 1, 'battleDeck');
    player.hand = bHand;
    player.battleDeck = bDeck;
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

async function handleLightOfClarity({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    let state = cloneDeep(gameState);
    for (const p of state.players) {
        if (p.isHuman && p.cipherHP > 0) {
            // Must re-assign state after each ability resolution
            state = await resolveCipherAbility({
                playerId: p.id,
                isAscended: p.cipherAscended,
                abilityIndex: 0, // +1 ability
                gameState: state,
                ignoreCost: true,
                recursionCount: 1, // Prevent loops
            });
        }
    }
    return state;
}

// --- Survival Card Handlers ---

async function handlePowerSurge({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.corePower += 5;
    return state;
}

async function handleGridOverload({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.players.forEach(p => {
        if (p.isHuman) {
            p.eeMax += 2;
            p.currentEE += 2;
        }
    });
    return state;
}

async function handleNaniteInjection({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (player) {
        player.cipherHP += 2;
    }
    return state;
}

async function handleSpatialCollapse({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    state.minions.forEach(m => m.positionIndex = Math.max(0, m.positionIndex - 3));
    return state;
}

async function handleEnergyCellMitosis({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (player) {
        player.eeMax += 2;
        player.currentEE += 2;
    }
    return state;
}

async function handleBattlePlan({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (player) {
        const { hand, deck } = drawCards(player, 2, 'battleDeck');
        player.hand = hand;
        player.battleDeck = deck;
    }
    return state;
}

async function handleRecursiveLoop({ card, playerId, gameState }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const player = state.players.find(p => p.id === playerId);
    if (player) {
        const { hand, deck } = drawCards(player, 2, 'survivalDeck');
        player.hand = hand;
        player.survivalDeck = deck;
    }
    return state;
}

async function handleHealthDoubler({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    const targetPlayer = getTargetPlayer(state, targetId) ?? state.players.find(p => p.id === playerId);
    if (targetPlayer) {
        targetPlayer.cipherHP *= 2;
    }
    return state;
}

async function handleFocusedBlast({ card, playerId, gameState, targetId }: CardAbilityContext): Promise<GameState> {
    const state = cloneDeep(gameState);
    damageTarget(targetId || 'titan-core', 10, state);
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
  "Temporal Paradox": handleTemporalParadox,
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
  "Light of Clarity": handleLightOfClarity,
  "Routine Maintenance": handleRoutineMaintenance,
  "Frequency Clarity": handleFrequencyClarity,
  "Planned Maintenance": handlePlannedMaintenance,
  "Patent Approval": handlePatentApproval,
  // Survival Cards
  "Power Surge": handlePowerSurge,
  "Grid Overload": handleGridOverload,
  "Nanite Injection": handleNaniteInjection,
  "Spatial Collapse": handleSpatialCollapse,
  "Energy Cell Mitosis": handleEnergyCellMitosis,
  "Battle Plan": handleBattlePlan,
  "Recursive Loop": handleRecursiveLoop,
  "Health Doubler": handleHealthDoubler,
  "Focused Blast": handleFocusedBlast,
};


// --- Main Resolver ---

export async function resolveCardAbility(context: CardAbilityContext): Promise<GameState> {
  const { card, playerId, gameState, targetId, isNestedCall, logger } = context;
  const player = gameState.players.find(p => p.id === playerId);

  if (!player) return gameState;
  
  if (isNestedCall && logger) {
      logger.log('✨', `Genesis Flow casts: '${card.name}'`);
  }
  
  // Handle infusions separately
  if (card.type === 'Infusion') {
    // In a real implementation, this would involve a knowledge check.
    const passedCheck = Math.random() > 0.5; 
    return await resolveInfusionEffect(card, player, gameState, passedCheck);
  }

  // Use the map to find the correct handler
  const handler = cardEffectsMap[card.name];
  if (handler) {
    const newState = await handler({ card, playerId, gameState, targetId, isNestedCall, logger });
    // Final cleanup of defeated minions
    newState.minions = newState.minions.filter(m => m.hp > 0);
    return newState;
  }

  console.warn(`[resolveCardAbility] No handler for card: "${card.name}"`);
  return gameState;
}
