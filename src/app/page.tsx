
"use client";

import { useState, useCallback } from "react";
import { GameBoard } from "@/components/game/game-board";
import { TitanTurn } from "@/components/game/titan-turn";
import { type PlayerState, type GameState, type GameCardData, type MinionState, type Quadrant } from "@/lib/types";
import { cipherCards } from "@/lib/card-data/cipher-cards";
import { greenCards } from "@/lib/card-data/green-cards";
import { redCards } from "@/lib/card-data/red-cards";
import { blueCards } from "@/lib/card-data/blue-cards";
import { whiteCards } from "@/lib/card-data/white-cards";
import { resolveCipherAbility } from "@/lib/cipher-ability-resolver";
import { resolveCardAbility } from "@/lib/card-ability-resolver";
import { cloneDeep } from 'lodash';
import { GameLogger } from "@/lib/game-logger";


const initialPlayers: PlayerState[] = [
  {
    id: "wesnik",
    name: "Wesnik",
    isHuman: true,
    cipherHP: 5,
    bonusHealth: 0,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: greenCards.slice(0, 5),
    deck: greenCards.slice(5),
    color: "green",
    cipher: cipherCards.find(c => c.id === 'cipher-2')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
  {
    id: "orion",
    name: "Orion",
    isHuman: true,
    cipherHP: 5,
    bonusHealth: 0,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: redCards.slice(0, 5),
    deck: redCards.slice(5),
    color: "red",
    cipher: cipherCards.find(c => c.id === 'cipher-4')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
  {
    id: "ixital",
    name: "Ixital",
    isHuman: true,
    cipherHP: 5,
    bonusHealth: 0,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: blueCards.slice(0, 5),
    deck: blueCards.slice(5),
    color: "blue",
    cipher: cipherCards.find(c => c.id === 'cipher-1')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
  {
    id: "urana",
    name: "Urana",
    isHuman: true,
    cipherHP: 5,
    bonusHealth: 0,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: whiteCards.slice(0, 5),
    deck: whiteCards.slice(5),
    color: "yellow",
    cipher: cipherCards.find(c => c.id === 'cipher-3')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
];

const quadrants: Quadrant[] = ['bottom-left', 'top-left', 'top-right', 'bottom-right'];

const spawnNewMinions = (): MinionState[] => {
  return quadrants.flatMap((quadrant) => {
    const minions: MinionState[] = [];

    minions.push({
      id: crypto.randomUUID(),
      hp: 12,
      maxHp: 12,
      quadrant: quadrant,
      pathId: `${quadrant}-path-M`,
      positionIndex: 0,
    });

    minions.push({
      id: crypto.randomUUID(),
      hp: 6,
      maxHp: 6,
      quadrant: quadrant,
      pathId: `${quadrant}-path-m`,
      positionIndex: 0,
    });

    return minions;
  });
};

const initialMinions: MinionState[] = spawnNewMinions();


const initialGameState: GameState = {
  players: initialPlayers,
  titanHP: 100,
  veilIntegrity: 100,
  corePower: 100,
  veilTargetable: false,
  currentPhase: "PlayerTurn",
  currentPlayerId: "wesnik", // This can be seen as the 'first' player, but all human players can act
  minions: initialMinions,
  d20Roll: 0,
};

// Cards that don't need a target slot and can be played immediately
const nonTargetedCardNames = [
    "Genesis Flow", "Non-renewable Energy", "Rejuvinate", "Flourish", "Cipher Surge", 
    "Verdant Decontamination", "Verdant Fury", "Power Cell Research", "Reroute Power", 
    "Power Experiment", "Research Dividends", "Energy Surplus", "Plasma Bindings", 
    "Welding Accident", "Alloy Smelting", "Geothermic Static", "Fusion Augmentation", 
    "Meteor Shower", "Exhaust Burst", "Future Circuitry", "Chronosurge", "Chronoshield", 
    "Temporal Paradox", "Projection Model", "Ctrl+C/Ctrl+V", "Temporal Strike", 
    "Urana’s Protection", "EMP", "EMP MKII", 
    "Security Protocol", "Radiation Blast", "Light of Clarity", "Routine Maintenance", 
    "Frequency Clarity", "Planned Maintenance", "Patent Approval",
    "Blue Infusion", "Green Infusion", "Red Infusion", "White Infusion"
];

const playerTargetedCardNames = [
    "Stress Test", "Urana’s Phalanx"
];

interface CipherTargetingState {
  type: 'cipher';
  playerId: string;
  isAscended: boolean;
  abilityIndex: number;
}

interface CardTargetingState {
    type: 'card_minion' | 'card_player' | 'card_slot';
    playerId: string;
    cardId: string;
}

type TargetingState = CipherTargetingState | CardTargetingState | null;


const logStateChanges = (logger: GameLogger, initialState: GameState, finalState: GameState) => {
    // Titan and Veil changes
    if (finalState.titanHP < initialState.titanHP) {
      logger.log('💥', `Titan takes ${initialState.titanHP - finalState.titanHP} damage.`);
    }
    if (finalState.veilIntegrity < initialState.veilIntegrity) {
      logger.log('🛡️', `Veil Integrity decreases by ${initialState.veilIntegrity - finalState.veilIntegrity}.`);
    }
     if (finalState.veilTargetable && !initialState.veilTargetable) {
      logger.log('🎯', 'Veil has been breached! The Titan is now targetable.');
    }

    // Core Power changes
    if (finalState.corePower > initialState.corePower) {
      logger.log('💡', `Core Power increases by ${finalState.corePower - initialState.corePower}.`);
    }
    if (finalState.corePower < initialState.corePower) {
      logger.log('💡', `Core Power decreases by ${initialState.corePower - finalState.corePower}.`);
    }
    
    // Player-specific changes
    initialState.players.forEach(initialPlayer => {
      const finalPlayer = finalState.players.find(p => p.id === initialPlayer.id);
      if (!finalPlayer) return;

      const playerLogger = new GameLogger(logger.indentLevel + 1);
      let hasPlayerLogs = false;
      
      if (finalPlayer.hand.length !== initialPlayer.hand.length) {
          const cardsDrawn = finalPlayer.hand.length - initialPlayer.hand.length;
          if (cardsDrawn > 0) {
            playerLogger.log('🃏', `${initialPlayer.name} draws ${cardsDrawn} card(s).`);
          } else {
             playerLogger.log('🃏', `${initialPlayer.name} discards ${-cardsDrawn} card(s).`);
          }
          hasPlayerLogs = true;
      }
      
      if (finalPlayer.eeMax !== initialPlayer.eeMax) {
        if (finalPlayer.eeMax > initialPlayer.eeMax) {
            playerLogger.log('⚡️', `${initialPlayer.name} gains ${finalPlayer.eeMax - initialPlayer.eeMax} max EE.`);
        } else {
            playerLogger.log('⚡️', `${initialPlayer.name} loses ${initialPlayer.eeMax - finalState.eeMax} max EE.`);
        }
        hasPlayerLogs = true;
      }

      if (finalPlayer.currentEE !== initialPlayer.currentEE) {
         playerLogger.log('⚡️', `${initialPlayer.name}'s current EE changes from ${initialPlayer.currentEE} to ${finalPlayer.currentEE}.`);
         hasPlayerLogs = true;
      }

      if (finalPlayer.cipherHP !== initialPlayer.cipherHP) {
        if (finalPlayer.cipherHP > initialPlayer.cipherHP) {
            playerLogger.log('❤️‍🩹', `${initialPlayer.name}'s Cipher heals for ${finalPlayer.cipherHP - initialPlayer.cipherHP} HP.`);
        } else {
            playerLogger.log('💔', `${initialPlayer.name}'s Cipher takes ${initialPlayer.cipherHP - finalPlayer.cipherHP} damage.`);
        }
        hasPlayerLogs = true;
      }
      
      if (finalPlayer.cipherAscended && !initialPlayer.cipherAscended) {
          playerLogger.log('✨', `${initialPlayer.name} has ascended!`);
          hasPlayerLogs = true;
      }
    });

    // Minion changes
    initialState.minions.forEach(initialMinion => {
      const finalMinion = finalState.minions.find(m => m.id === initialMinion.id);
      if (!finalMinion) {
        logger.log('💀', `Minion ${initialMinion.id.substring(0,4)} is defeated.`);
      } else {
        if (finalMinion.hp < initialMinion.hp) {
          logger.log('💥', `Minion ${initialMinion.id.substring(0,4)} takes ${initialMinion.hp - finalMinion.hp} damage.`);
        }
        if (finalMinion.positionIndex !== initialMinion.positionIndex) {
          logger.log('🚶', `Minion ${initialMinion.id.substring(0,4)} moves to position ${finalMinion.positionIndex}.`);
        }
        if (finalMinion.paralyzed && !initialMinion.paralyzed) {
          logger.log('❄️', `Minion ${initialMinion.id.substring(0,4)} becomes paralyzed.`);
        }
      }
    });
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [targetingState, setTargetingState] = useState<TargetingState | null>(null);
  
  const handlePlayCard = useCallback(async (cardId: string, playerId: string, targetId?: string) => {
    const logger = new GameLogger();
    const initialState = cloneDeep(gameState);
    
    const player = gameState.players.find(p => p.id === playerId);
    const cardToPlay = player?.hand.find(c => c.id === cardId);
    
    if (!player || !cardToPlay || (cardToPlay.cost && player.currentEE < cardToPlay.cost)) return;
    
    logger.log('🃏', `Player ${player.name} plays '${cardToPlay.name}'${targetId ? ` on target ${targetId.substring(0,4)}`: ''}.`);
    logger.group();

    // Deduct cost and remove card from hand first
    const intermediateState: GameState = {
        ...gameState,
        players: gameState.players.map(p => {
            if (p.id === playerId) {
                return {
                    ...p,
                    currentEE: p.currentEE - (cardToPlay.cost || 0),
                    hand: p.hand.filter(c => c.id !== cardId),
                };
            }
            return p;
        })
    };
    
    const newState = await resolveCardAbility({
        card: cardToPlay,
        playerId,
        gameState: intermediateState,
        targetId,
    });

    logStateChanges(logger, initialState, newState);
    logger.groupEnd();
    
    setGameState(newState);
    setTargetingState(null);
  }, [gameState]);

  const handleSelectCard = useCallback((cardId: string, playerId: string) => {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player || !player.isHuman) return;

    const card = player.hand.find(c => c.id === cardId);
    if (!card || (card.cost && card.cost > player.currentEE)) {
        console.log("Not enough EE or card not found");
        setTargetingState(null);
        return;
    }
    
    if (nonTargetedCardNames.includes(card.name)) {
        handlePlayCard(cardId, playerId);
        return;
    }

    if (playerTargetedCardNames.includes(card.name)) {
        console.log(`[CLIENT] Card ${card.name} requires player target.`);
        setTargetingState({ type: 'card_player', cardId, playerId });
        return;
    }

    // Default to minion/slot targeting
    console.log(`[CLIENT] Selected card: ${card.name} for minion/slot targeting.`);
    setTargetingState(prevState => 
      (prevState?.type === 'card_minion' && prevState.cardId === cardId) 
      ? null 
      : { type: 'card_minion', cardId, playerId }
    );
  }, [gameState, handlePlayCard]);

  const handleUseCipherAbility = useCallback(async ({ playerId, isAscended, abilityIndex, targetId }: { playerId: string; isAscended: boolean; abilityIndex: number; targetId?: string }) => {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player || !player.isHuman || player.cipherAbilityUsed) return;

    const newState = await resolveCipherAbility({
        playerId,
        isAscended,
        abilityIndex,
        gameState,
        targetId,
    });
    setGameState(newState);
    setTargetingState(null);
  }, [gameState]);

  const handleInitiateTargeting = useCallback((playerId: string, isAscended: boolean, abilityIndex: number) => {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player || !player.isHuman) return;

    console.log(`Player ${playerId} is targeting for ability ${abilityIndex}`);
    setTargetingState({ type: 'cipher', playerId, isAscended, abilityIndex });
  }, [gameState.players]);
  
  const handleSelectTarget = useCallback(async (targetId: string) => {
    if (!targetingState) {
        console.warn("handleSelectTarget called without a valid targeting context.");
        return;
    }
    
    if (targetingState.type === 'cipher') {
        console.log(`Target ${targetId} selected for player ${targetingState.playerId}`);
        await handleUseCipherAbility({ ...targetingState, targetId });
    } else if (targetingState.type === 'card_minion') {
        console.log(`Card ${targetingState.cardId} from player ${targetingState.playerId} targets minion ${targetId}`);
        await handlePlayCard(targetingState.cardId, targetingState.playerId, targetId);
    } else if (targetingState.type === 'card_player') {
        console.log(`Card ${targetingState.cardId} from player ${targetingState.playerId} targets player ${targetId}`);
        await handlePlayCard(targetingState.cardId, targetingState.playerId, targetId);
    }
    setTargetingState(null);
  }, [targetingState, handleUseCipherAbility, handlePlayCard]);

  const handleAscendCipher = useCallback((playerId: string) => {
    setGameState(prevGameState => {
        const newPlayers = prevGameState.players.map(p => {
            if (p.id === playerId && !p.cipherAscended && p.currentEE >= 10) {
                console.log(`Player ${p.id} ascended their Cipher: ${p.cipher.back.name}`);
                return {
                    ...p,
                    currentEE: p.currentEE - 10,
                    cipherAscended: true,
                };
            }
            return p;
        });
        return { ...prevGameState, players: newPlayers };
    });
  }, []);

  const handleEndTurn = useCallback(() => {
    console.log(`Human players ended their turn. Transitioning to Titan's Turn.`);
    
    setGameState(prevGameState => ({ 
        ...prevGameState, 
        currentPhase: 'TitanTurn',
        d20Roll: Math.floor(Math.random() * 20) + 1,
      }));
  }, []);

  const handleTitanTurnEnd = useCallback((wasCorrect: boolean) => {
    console.log("Titan's turn ended. Advancing minions and starting new player turn.");

    setGameState(prevGameState => {
      let psychicDamage = prevGameState.d20Roll;
      if (wasCorrect) {
          psychicDamage = Math.floor(psychicDamage / 2);
          console.log(`Knowledge check correct! Psychic damage reduced to ${psychicDamage}.`);
      } else {
          console.log(`Knowledge check failed! Full psychic damage of ${psychicDamage} applied.`);
      }

      const humanPlayers = prevGameState.players.filter(p => p.isHuman);
      const damagePerPlayer = humanPlayers.length > 0 ? Math.floor(psychicDamage / humanPlayers.length) : 0;

       const updatedPlayers = prevGameState.players.map(p => {
        if (p.isHuman) {
          const newEEMax = p.eeMax + 1;
          const [newCard, ...remainingDeck] = p.deck;
          const newHand = newCard ? [...p.hand, newCard] : p.hand;

          return {
            ...p,
            cipherHP: p.cipherHP - damagePerPlayer,
            eeMax: newEEMax,
            currentEE: newEEMax,
            cipherAbilityUsed: false,
            hand: newHand,
            deck: remainingDeck,
          };
        }
        return p;
      });

      const advancedMinions = prevGameState.minions.map(m => ({
          ...m,
          positionIndex: m.positionIndex + 1,
      }));

      const newMinions = spawnNewMinions();

      return { 
        ...prevGameState, 
        players: updatedPlayers,
        minions: [...advancedMinions, ...newMinions],
        currentPhase: 'PlayerTurn',
      };
    });
  }, []);

  const handleSelectSlot = useCallback((slotId: string) => {
    if (!targetingState || targetingState.type !== 'card_slot') return;
    
    console.log(`[CLIENT] Card ${targetingState.cardId} from player ${targetingState.playerId} placed in slot ${slotId}`);
    handlePlayCard(targetingState.cardId, targetingState.playerId, slotId);
  }, [targetingState, handlePlayCard]);
  

  const isTargetingMinions = targetingState?.type === 'cipher' || targetingState?.type === 'card_minion';
  const targetableMinions = isTargetingMinions ? gameState.minions.map(m => m.id) : [];

  const isTargetingPlayers = targetingState?.type === 'card_player';
  const targetablePlayers = isTargetingPlayers ? gameState.players.map(p => p.id) : [];

  return (
      <div className="flex h-screen w-full bg-background text-foreground">
        <main className="flex-1 relative">
          {gameState.currentPhase === 'PlayerTurn' && (
            <GameBoard
              players={gameState.players}
              gameState={gameState}
              onSelectCard={handleSelectCard}
              onSelectSlot={handleSelectSlot}
              onUseCipherAbility={handleUseCipherAbility}
              onAscendCipher={handleAscendCipher}
              onEndTurn={handleEndTurn}
              targetingState={targetingState}
              targetableMinions={targetableMinions}
              targetablePlayers={targetablePlayers}
              onSelectTarget={handleSelectTarget}
              onInitiateTargeting={handleInitiateTargeting}
            />
          )}
          {gameState.currentPhase === 'TitanTurn' && (
            <TitanTurn 
              d20Roll={gameState.d20Roll} 
              onContinue={handleTitanTurnEnd} 
            />
          )}
        </main>
      </div>
  );
}

    