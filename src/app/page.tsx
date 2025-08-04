"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game/game-board";
import { type PlayerState, type GameState } from "@/lib/types";
import { ALL_CARDS } from "@/lib/initial-cards";
import { cipherCards } from "@/lib/card-data/cipher-cards";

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
    hand: ALL_CARDS.slice(0, 3),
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
    hand: ALL_CARDS.slice(3, 6),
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
    hand: ALL_CARDS.slice(1, 4),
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
    hand: ALL_CARDS.slice(2, 5),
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
};

export default function Home() {
  const [players, setPlayers] = useState<PlayerState[]>(initialPlayers);
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [selectedCard, setSelectedCard] = useState<{cardId: string, playerId: string} | null>(null);

  const handleSelectCard = (cardId: string, playerId: string) => {
    const player = players.find(p => p.id === playerId);
    if (player && player.isHuman) {
      setSelectedCard(prevState => {
        if (prevState && prevState.cardId === cardId) {
          return null;
        }
        return { cardId, playerId };
      });
    }
  };

  const handleSelectSlot = (slotId: string, playerId: string) => {
    // This logic is now defunct since slots are removed, 
    // but we'll keep the shell of the function in case we need it for other interactions.
    if (!selectedCard || selectedCard.playerId !== playerId) return;
    console.log(`Slot ${slotId} selected by player ${playerId}. Card to place: ${selectedCard.cardId}`);
    setSelectedCard(null);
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
              selectedCardId={selectedCard?.cardId ?? null}
            />
          </div>
        </main>
      </div>
  );
}
