"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game/game-board";
import { type PlayerState, type GameState, type TurnPhase } from "@/lib/types";
import { ALL_CARDS } from "@/lib/initial-cards";
import { cipherCards } from "@/lib/card-data/cipher-cards";
import { Button } from "@/components/ui/button";

const initialPlayers: PlayerState[] = [
  {
    id: "wesnik",
    name: "Wesnik",
    isHuman: true,
    cipherHP: 30,
    bonusHealth: 5,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: ALL_CARDS.slice(0, 5),
    color: "green",
    cipher: cipherCards.find(c => c.id === 'cipher-2')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
  {
    id: "orion",
    name: "Orion",
    isHuman: false,
    cipherHP: 8,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: ALL_CARDS.slice(5, 10),
    color: "red",
    cipher: cipherCards.find(c => c.id === 'cipher-4')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
  {
    id: "ixital",
    name: "Ixital",
    isHuman: false,
    cipherHP: 30,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: ALL_CARDS.slice(10, 15),
    color: "blue",
    cipher: cipherCards.find(c => c.id === 'cipher-1')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
  {
    id: "urana",
    name: "Urana",
    isHuman: false,
    cipherHP: 18,
    currentEE: 10,
    eeMax: 10,
    corePower: 5,
    status: "online",
    hand: ALL_CARDS.slice(15, 20),
    color: "yellow",
    cipher: cipherCards.find(c => c.id === 'cipher-3')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
];

const initialGameState: GameState = {
  titanHP: 100,
  veilIntegrity: 100,
  corePower: 100,
  veilTargetable: false,
  currentPhase: "PlayerTurn",
  currentPlayerId: "wesnik",
};

export default function Home() {
  const [players, setPlayers] = useState<PlayerState[]>(initialPlayers);
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [selectedCardId, setSelectedCard] = useState<string | null>(null);
  
  const humanPlayer = players.find(p => p.isHuman);

  const handleSelectCard = (cardId: string, playerId: string) => {
    if (playerId !== gameState.currentPlayerId || !humanPlayer || playerId !== humanPlayer.id) return;

    const card = humanPlayer.hand.find(c => c.id === cardId);
    if (!card || card.cost > humanPlayer.currentEE) {
        console.log("Not enough EE or card not found");
        setSelectedCard(null);
        return;
    }
    
    setSelectedCard(prevId => prevId === cardId ? null : cardId);
  };
  
  const handlePlayCard = (cardId: string) => {
    setPlayers(prevPlayers => {
        return prevPlayers.map(p => {
            if (p.id === gameState.currentPlayerId && p.isHuman) {
                const cardToPlay = p.hand.find(c => c.id === cardId);
                if (!cardToPlay || p.currentEE < cardToPlay.cost) return p;

                console.log(`Player ${p.id} played ${cardToPlay.name}`);

                return {
                    ...p,
                    currentEE: p.currentEE - cardToPlay.cost,
                    hand: p.hand.filter(c => c.id !== cardId),
                };
            }
            return p;
        });
    });
    setSelectedCard(null);
  };

  const handleUseCipherAbility = (playerId: string) => {
    if (playerId !== gameState.currentPlayerId) return;

    setPlayers(prevPlayers => prevPlayers.map(p => {
        if (p.id === playerId && !p.cipherAbilityUsed) {
            console.log(`Player ${p.id} used Cipher ability: ${p.cipher.front.name}`);
            return { 
                ...p, 
                cipherAbilityUsed: true,
                bonusHealth: (p.bonusHealth || 0) + 5 // Example effect
            };
        }
        return p;
    }));
  };

  const handleEndTurn = () => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    
    console.log(`Ending turn for ${gameState.currentPlayerId}`);
    
    // Logic for the end of the current player's turn
    setPlayers(prevPlayers => prevPlayers.map(p => {
      if (p.id === gameState.currentPlayerId) {
        const newEEMax = p.eeMax + 1;
        // Mock drawing 1 card. In a real game, you'd pull from a deck.
        const newCard = ALL_CARDS[Math.floor(Math.random() * ALL_CARDS.length)];
        return {
          ...p,
          eeMax: newEEMax,
          currentEE: newEEMax,
          cipherAbilityUsed: false,
          hand: [...p.hand, { ...newCard, id: crypto.randomUUID() }]
        };
      }
      return p;
    }));

    // Switch to next player (simple rotation for now)
    const currentPlayerIndex = players.findIndex(p => p.id === gameState.currentPlayerId);
    const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
    const nextPlayerId = players[nextPlayerIndex].id;

    setGameState(prevGameState => ({
        ...prevGameState,
        // For now, we'll just cycle through players. Titan turn logic will come later.
        currentPlayerId: nextPlayerId, 
    }));
    setSelectedCard(null);
  };

  // This is a placeholder for dropping a card on a slot
  const handleSelectSlot = (slotId: string, playerId: string) => {
    if (!selectedCardId || playerId !== gameState.currentPlayerId) return;
    
    console.log(`Card ${selectedCardId} placed in slot ${slotId}`);
    handlePlayCard(selectedCardId);
  };

  return (
      <div className="flex h-screen w-full bg-background text-foreground">
        <main className="flex-1 relative overflow-auto">
          <div className="h-screen overflow-auto">
            <GameBoard
              players={players}
              gameState={gameState}
              onSelectCard={handleSelectCard}
              onSelectSlot={handleSelectSlot}
              onUseCipherAbility={handleUseCipherAbility}
              selectedCardId={selectedCardId}
            />
          </div>
           {gameState.currentPlayerId === humanPlayer?.id && (
            <div className="absolute bottom-4 right-4 z-50">
              <Button onClick={handleEndTurn} size="lg" className="font-headline tracking-wider">
                End Turn
              </Button>
            </div>
          )}
        </main>
      </div>
  );
}
