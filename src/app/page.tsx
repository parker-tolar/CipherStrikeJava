
"use client";

import { useState, useEffect, useCallback } from "react";
import { GameBoard } from "@/components/game/game-board";
import { TitanTurn } from "@/components/game/titan-turn";
import { type PlayerState, type GameState, type MinionState, type Quadrant, type LaneType } from "@/lib/types";
import { ALL_CARDS } from "@/lib/initial-cards";
import { cipherCards } from "@/lib/card-data/cipher-cards";
import { greenCards } from "@/lib/card-data/green-cards";
import { redCards } from "@/lib/card-data/red-cards";
import { blueCards } from "@/lib/card-data/blue-cards";
import { whiteCards } from "@/lib/card-data/white-cards";
import { resolveCipherAbility } from "@/lib/cipher-ability-resolver";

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

interface TargetingState {
  playerId: string;
  isAscended: boolean;
  abilityIndex: number;
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [selectedCardId, setSelectedCard] = useState<string | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [targetingState, setTargetingState] = useState<TargetingState | null>(null);
  
  const handleSelectCard = useCallback((cardId: string, playerId: string) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    
    const player = gameState.players.find(p => p.id === playerId);
    if (!player || !player.isHuman) return;

    const card = player.hand.find(c => c.id === cardId);
    if (!card || (card.cost && card.cost > player.currentEE)) {
        console.log("Not enough EE or card not found");
        setSelectedCard(null);
        setSelectedPlayerId(null);
        return;
    }
    
    setSelectedCard(prevId => prevId === cardId ? null : cardId);
    setSelectedPlayerId(playerId);
  }, [gameState.currentPhase, gameState.players]);
  
  const handlePlayCard = useCallback((cardId: string, playerId: string) => {
    setGameState(prevGameState => {
      const newPlayers = prevGameState.players.map(p => {
          if (p.id === playerId) {
              const cardToPlay = p.hand.find(c => c.id === cardId);
              if (!cardToPlay || (cardToPlay.cost && p.currentEE < cardToPlay.cost)) return p;

              console.log(`Player ${p.id} played ${cardToPlay.name}`);

              return {
                  ...p,
                  currentEE: p.currentEE - (cardToPlay.cost || 0),
                  hand: p.hand.filter(c => c.id !== cardId),
              };
          }
          return p;
      });
      return { ...prevGameState, players: newPlayers };
    });
    setSelectedCard(null);
    setSelectedPlayerId(null);
  }, []);

  const handleUseCipherAbility = useCallback(async ({ playerId, isAscended, abilityIndex, targetId }: { playerId: string; isAscended: boolean; abilityIndex: number; targetId?: string }) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    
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
  }, [gameState]);

  const handleInitiateTargeting = useCallback((playerId: string, isAscended: boolean, abilityIndex: number) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    const player = gameState.players.find(p => p.id === playerId);
    if (!player || !player.isHuman) return;

    console.log(`Player ${playerId} is targeting for ability ${abilityIndex}`);
    setTargetingState({ playerId, isAscended, abilityIndex });
  }, [gameState.currentPhase, gameState.players]);
  
  const handleSelectTarget = useCallback(async (targetId: string) => {
    if (!targetingState) return;
    
    console.log(`Target ${targetId} selected for player ${targetingState.playerId}`);

    if (targetId === 'titan-core') {
       await handleUseCipherAbility({ ...targetingState, targetId: undefined });
    } else {
       await handleUseCipherAbility({ ...targetingState, targetId });
    }

    // Reset targeting mode
    setTargetingState(null);
  }, [targetingState, handleUseCipherAbility]);

  const handleAscendCipher = useCallback((playerId: string) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    const player = gameState.players.find(p => p.id === playerId);
    if (!player || !player.isHuman) return;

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
  }, [gameState.currentPhase, gameState.players]);

  const handleEndTurn = useCallback(() => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    
    console.log(`Human players ended their turn. Transitioning to Titan's Turn.`);
    
    setGameState(prevGameState => ({ 
        ...prevGameState, 
        currentPhase: 'TitanTurn',
        d20Roll: Math.floor(Math.random() * 20) + 1,
      }));
  }, [gameState.currentPhase]);

  const handleTitanTurnEnd = useCallback((wasCorrect: boolean) => {
    console.log("Titan's turn ended. Advancing minions and starting new player turn.");

    setGameState(prevGameState => {
      // This function should not run if it's not the Titan's turn.
      if (prevGameState.currentPhase !== 'TitanTurn') return prevGameState;
      
      let psychicDamage = prevGameState.d20Roll;
      if (wasCorrect) {
          psychicDamage = Math.floor(psychicDamage / 2);
          console.log(`Knowledge check correct! Psychic damage reduced to ${psychicDamage}.`);
      } else {
          console.log(`Knowledge check failed! Full psychic damage of ${psychicDamage} applied.`);
      }

      // Apply damage to all human players' Ciphers equally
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

  // This is a placeholder for dropping a card on a slot
  const handleSelectSlot = useCallback((slotId: string) => {
    if (!selectedCardId || !selectedPlayerId) return;
    
    console.log(`Card ${selectedCardId} from player ${selectedPlayerId} placed in slot ${slotId}`);
    handlePlayCard(selectedCardId, selectedPlayerId);
  }, [selectedCardId, selectedPlayerId, handlePlayCard]);
  
  const isTargeting = targetingState !== null;
  // For now, assume all minions are targetable when targeting is active
  const targetableMinions = isTargeting ? gameState.minions.map(m => m.id) : [];
  
  useEffect(() => {
    if (gameState.veilIntegrity <= 0 && !gameState.veilTargetable) {
      setGameState(prevState => ({
        ...prevState,
        veilTargetable: true
      }));
    }
  }, [gameState.veilIntegrity, gameState.veilTargetable]);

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
              selectedCardId={selectedCardId}
              selectedPlayerId={selectedPlayerId}
              isTargeting={isTargeting}
              targetableMinions={targetableMinions}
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

    