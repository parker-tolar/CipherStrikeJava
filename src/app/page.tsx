"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game/game-board";
// import AppSidebar from "@/components/app-sidebar";
import { type PlayerData } from "@/lib/types";
import { INITIAL_CARDS } from "@/lib/initial-cards";
// import { SidebarProvider } from "@/components/ui/sidebar";

const initialPlayers: PlayerData[] = [
  {
    id: "wesnik",
    name: "Wesnik",
    isHuman: true,
    health: 30,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(0, 3),
    color: "green",
  },
  {
    id: "orion",
    name: "Orion",
    isHuman: false,
    health: 30,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(3, 6),
    color: "red",
  },
  {
    id: "ixital",
    name: "Ixital",
    isHuman: false,
    health: 30,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(1, 4),
    color: "blue",
  },
  {
    id: "urana",
    name: "Urana",
    isHuman: false,
    health: 30,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(2, 5),
    color: "yellow",
  },
];


export default function Home() {
  const [players, setPlayers] = useState<PlayerData[]>(initialPlayers);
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
    if (!selectedCard || selectedCard.playerId !== playerId) return;

    // This logic is now defunct since slots are removed, 
    // but we'll keep the shell of the function in case we need it for other interactions.
    console.log(`Slot ${slotId} selected by player ${playerId}. Card to place: ${selectedCard.cardId}`);
    
    // In a real implementation, you might drop a card onto a target on the board,
    // which would be handled here.
    setSelectedCard(null);
  };

  return (
      <div className="flex h-screen w-full bg-background text-foreground">
        {/* <AppSidebar /> */}
        <main className="flex-1 relative overflow-hidden">
          <div className="h-screen overflow-auto">
            <GameBoard
              players={players}
              onSelectCard={handleSelectCard}
              onSelectSlot={handleSelectSlot}
              selectedCardId={selectedCard?.cardId ?? null}
            />
          </div>
        </main>
      </div>
  );
}
