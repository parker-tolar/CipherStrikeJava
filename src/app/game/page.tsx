

"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams } from 'next/navigation';
import { GameBoard } from "@/components/game/game-board";
import { TitanTurn } from "@/components/game/titan-turn";
import { type PlayerState, type GameState, type GameCardData, type MinionState, type Quadrant, type CardType, type SessionSettings, type GameStatus } from "@/lib/types";
import { cipherCards } from "@/lib/card-data/cipher-cards";
import { greenCards } from "@/lib/card-data/green-cards";
import { redCards } from "@/lib/card-data/red-cards";
import { blueCards } from "@/lib/card-data/blue-cards";
import { whiteCards } from "@/lib/card-data/white-cards";
import { survivalCards } from "@/lib/card-data/survival-cards";
import { resolveCipherAbility } from "@/lib/cipher-ability-resolver";
import { resolveCardAbility } from "@/lib/card-ability-resolver";
import { cloneDeep } from 'lodash';
import { GameLogger } from "@/lib/game-logger";
import { CardPeekDialog } from "@/components/game/card-peek-dialog";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Trophy } from "lucide-react";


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
    hand: greenCards.filter(c => c.type !== 'Survival').slice(0, 3),
    battleDeck: greenCards.filter(c => c.type !== 'Survival').slice(3),
    survivalDeck: survivalCards,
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
    hand: redCards.filter(c => c.type !== 'Survival').slice(0, 3),
    battleDeck: redCards.filter(c => c.type !== 'Survival').slice(3),
    survivalDeck: survivalCards,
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
    hand: blueCards.filter(c => c.type !== 'Survival').slice(0, 3),
    battleDeck: blueCards.filter(c => c.type !== 'Survival').slice(3),
    survivalDeck: survivalCards,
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
    hand: whiteCards.filter(c => c.type !== 'Survival').slice(0, 3),
    battleDeck: whiteCards.filter(c => c.type !== 'Survival').slice(3),
    survivalDeck: survivalCards,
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
  turnCount: 0,
  sessionSettings: {
    sessionType: 'skills-acquisition',
    framework: 'IBSF',
    languageMode: 'conventional',
  },
  gameStatus: 'playing',
};

const nonTargetedCardNames = [
    "Genesis Flow", "Rejuvinate", "Flourish", "Cipher Surge", "Verdant Decontamination", 
    "Verdant Fury", "Power Cell Research", "Reroute Power", "Power Experiment", 
    "Research Dividends",
    "Political Disagreement", "Welding Accident", "Alloy Smelting", "Geothermic Static", 
    "Fusion Augmentation", "Meteor Shower", "Exhaust Burst",
    "Future Circuitry", "Temporal Paradox", "Projection Model", "Ctrl+C/Ctrl+V", 
    "Temporal Strike", 
    "Urana’s Protection", "EMP", "EMP MKII", "Security Protocol", "Radiation Blast", 
    "Light of Clarity", "Routine Maintenance", "Frequency Clarity", "Planned Maintenance", 
    "Patent Approval",
    "Blue Infusion", "Green Infusion", "Red Infusion", "White Infusion",
    "Spatial Collapse", "Power Surge", "Energy Cell Mitosis", "Battle Plan",
    "Nanite Injection", "Grid Overload", "Recursive Loop", "Health Doubler",
    "Focused Blast", "Faustian Bargain", "Total Recall"
];

const playerTargetedCardNames = [
    "Stress Test", "Urana’s Phalanx", "Energy Surplus"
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

interface PeekState {
    playerId: string;
    deckType: 'battleDeck' | 'survivalDeck';
    count: number;
    cards: GameCardData[];
}


const logStateChanges = (logger: GameLogger, initialState: GameState, finalState: GameState) => {
    if (finalState.titanHP < initialState.titanHP) {
      logger.log('💥', `Titan takes ${initialState.titanHP - finalState.titanHP} damage.`);
    }
    if (finalState.veilIntegrity < initialState.veilIntegrity) {
      logger.log('🛡️', `Veil Integrity decreases by ${initialState.veilIntegrity - finalState.veilIntegrity}.`);
    }
     if (finalState.veilTargetable && !initialState.veilTargetable) {
      logger.log('🎯', 'Veil has been breached! The Titan is now targetable.');
    }
    if (finalState.corePower > initialState.corePower) {
      logger.log('💡', `Core Power increases by ${finalState.corePower - initialState.corePower}.`);
    }
    if (finalState.corePower < initialState.corePower) {
      logger.log('💡', `Core Power decreases by ${finalState.corePower - initialState.corePower}.`);
    }
    initialState.players.forEach(initialPlayer => {
      const finalPlayer = finalState.players.find(p => p.id === initialPlayer.id);
      if (!finalPlayer) return;

      const playerLogger = new GameLogger(logger.indentLevel + 1);
      let hasPlayerLogs = false;
      
      const cardsDrawn = finalPlayer.hand.length - initialPlayer.hand.length;
      if (cardsDrawn > 0) {
        playerLogger.log('🃏', `${initialPlayer.name} draws ${cardsDrawn} card(s).`);
        hasPlayerLogs = true;
      } else if (cardsDrawn < 0) {
          playerLogger.log('🃏', `${initialPlayer.name} discards ${-cardsDrawn} card(s).`);
          hasPlayerLogs = true;
      }
      
      if (finalPlayer.eeMax !== initialPlayer.eeMax) {
        if (finalPlayer.eeMax > initialPlayer.eeMax) {
            playerLogger.log('⚡️', `${initialPlayer.name} gains ${finalPlayer.eeMax - initialPlayer.eeMax} max EE.`);
        } else {
            playerLogger.log('⚡️', `${initialPlayer.name} loses ${initialPlayer.eeMax - finalPlayer.eeMax} max EE.`);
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

function GamePage() {
  const searchParams = useSearchParams();
  const [gameState, setGameState] = useState<GameState>(() => {
    const sessionType = searchParams.get('sessionType') || 'skills-acquisition';
    const framework = searchParams.get('framework') || 'IBSF';
    const languageMode = (searchParams.get('languageMode') as 'conventional' | 'lore') || 'conventional';
    return {
      ...initialGameState,
      sessionSettings: { sessionType, framework, languageMode }
    };
  });
  const [targetingState, setTargetingState] = useState<TargetingState | null>(null);
  const [peekState, setPeekState] = useState<PeekState | null>(null);

  const checkWinCondition = (state: GameState) => {
    if (state.titanHP <= 0) {
      setGameState(prev => ({ ...prev, gameStatus: 'won' }));
    }
    // Could add a lose condition here too
  };


  useEffect(() => {
    const playerWithPeekRequest = gameState.players.find(p => p.needsToPeek);
    if (playerWithPeekRequest && playerWithPeekRequest.needsToPeek) {
      console.log(`[CLIENT] Player ${playerWithPeekRequest.id} needs to peek at their deck.`);
      const player = gameState.players.find(p => p.id === playerWithPeekRequest.id)!;
      setPeekState({
        playerId: player.id,
        deckType: player.needsToPeek!.deckType,
        count: player.needsToPeek!.count,
        cards: player[player.needsToPeek!.deckType].slice(0, player.needsToPeek!.count),
      });
      setGameState(prev => ({
        ...prev,
        players: prev.players.map(p => 
          p.id === player.id ? { ...p, needsToPeek: undefined } : p
        ),
      }));
    }
  }, [gameState.players]);

  const handleFinishPeek = useCallback((playerId: string, deckType: 'battleDeck' | 'survivalDeck', reorderedCards: GameCardData[], drawAmount: number) => {
    setGameState(prev => {
        const player = prev.players.find(p => p.id === playerId)!;
        const originalDeck = player[deckType];
        const restOfDeck = originalDeck.slice(reorderedCards.length);
        const newFullDeck = [...reorderedCards, ...restOfDeck];
        const cardsToDraw = newFullDeck.slice(0, drawAmount);
        const finalDeck = newFullDeck.slice(drawAmount);

        return {
            ...prev,
            players: prev.players.map(p => {
                if (p.id === playerId) {
                    return {
                        ...p,
                        hand: [...p.hand, ...cardsToDraw],
                        [deckType]: finalDeck,
                    };
                }
                return p;
            })
        };
    });
    setPeekState(null);
  }, []);
  
  const handlePlayCard = useCallback(async (cardId: string, playerId: string, targetId?: string) => {
    const logger = new GameLogger();
    const initialState = cloneDeep(gameState);
    
    const player = gameState.players.find(p => p.id === playerId);
    const cardToPlay = player?.hand.find(c => c.id === cardId);
    
    if (!player || !cardToPlay || (cardToPlay.cost && player.currentEE < cardToPlay.cost)) return;
    
    logger.log('🃏', `Player ${player.name} plays '${cardToPlay.name}'${targetId ? ` on target ${targetId.substring(0,4)}`: ''}.`);
    logger.group();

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
        logger,
    });

    logStateChanges(logger, initialState, newState);
    logger.groupEnd();
    
    setGameState(newState);
    setTargetingState(null);
    checkWinCondition(newState);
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
    checkWinCondition(newState);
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
        turnCount: prevGameState.turnCount + 1,
      }));
  }, []);

  const handleTitanTurnEnd = useCallback((engagementLevel: 'low' | 'medium' | 'high') => {
    console.log(`Titan's turn ended with ${engagementLevel} engagement. Advancing minions and starting new player turn.`);

    setGameState(prevGameState => {
      let psychicDamage = prevGameState.d20Roll;
      
      switch(engagementLevel) {
        case 'high':
          psychicDamage = Math.floor(psychicDamage * 0.5); // 50% damage
          break;
        case 'medium':
          psychicDamage = Math.floor(psychicDamage * 0.75); // 75% damage
          break;
        case 'low':
        default:
          // 100% damage
          break;
      }
      console.log(`Engagement level '${engagementLevel}' adjusted psychic damage to ${psychicDamage}.`);

      const humanPlayers = prevGameState.players.filter(p => p.isHuman);
      const damagePerPlayer = humanPlayers.length > 0 ? Math.floor(psychicDamage / humanPlayers.length) : 0;

       const updatedPlayers = prevGameState.players.map(p => {
        if (p.isHuman) {
          const newEEMax = p.eeMax + 1;
          
          const [newBattleCard, ...remainingBattleDeck] = p.battleDeck;
          let newHand = newBattleCard ? [...p.hand, newBattleCard] : p.hand;

          const [newSurvivalCard, ...remainingSurvivalDeck] = p.survivalDeck;
          newHand = newSurvivalCard ? [...newHand, newSurvivalCard] : newHand;

          return {
            ...p,
            cipherHP: p.cipherHP - damagePerPlayer,
            eeMax: newEEMax,
            currentEE: newEEMax,
            cipherAbilityUsed: false,
            hand: newHand,
            battleDeck: remainingBattleDeck,
            survivalDeck: remainingSurvivalDeck,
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

  if (gameState.gameStatus === 'won') {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full bg-background text-foreground">
        <Trophy className="w-24 h-24 text-yellow-400 animate-bounce" />
        <h1 className="text-5xl font-headline text-primary mt-4">VICTORY</h1>
        <p className="text-muted-foreground mt-2">You have defeated the Titan and saved the Veil!</p>
        <Link href="/" passHref>
          <Button className="mt-8">Play Again</Button>
        </Link>
      </div>
    );
  }

  return (
      <div className="flex h-screen w-full bg-background text-foreground">
        <main className="flex-1 relative">
            {peekState && (
                <CardPeekDialog
                    isOpen={!!peekState}
                    cards={peekState.cards}
                    deckType={peekState.deckType}
                    onConfirm={(reorderedCards, drawCount) => handleFinishPeek(peekState.playerId, peekState.deckType, reorderedCards, drawCount)}
                    drawAmount={gameState.players.find(p => p.id === peekState.playerId)?.needsToPeek?.drawAmount || 0}
                />
            )}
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
              gameState={gameState}
              onContinue={handleTitanTurnEnd} 
            />
          )}
        </main>
      </div>
  );
}

export default function GamePageWrapper() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <GamePage />
    </Suspense>
  )
}
