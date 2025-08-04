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
    bonusHealth: 5,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(0, 3),
    color: "green",
    passive: {
        name: "Overclock",
        effect: "Starts with +2 bonus Energy each turn."
    }
  },
  {
    id: "orion",
    name: "Orion",
    isHuman: false,
    health: 8,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(3, 6),
    color: "red",
    passive: {
      name: "Aggressor Protocol",
      effect: "Cards gain +1 Attack on the turn they are played."
    }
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
    passive: {
      name: "Phase Shift",
      effect: "The first time this Cipher is attacked each turn, ignore the damage."
    }
  },
  {
    id: "urana",
    name: "Urana",
    isHuman: false,
    health: 18,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(2, 5),
    color: "yellow",
    passive: {
        name: "Nano-repair",
        effect: "Heals 1 HP at the start of each turn."
    }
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
    // This logic is now defunct since slots are removed, 
    // but we'll keep the shell of the function in case we need it for other interactions.
    if (!selectedCard || selectedCard.playerId !== playerId) return;
    console.log(`Slot ${slotId} selected by player ${playerId}. Card to place: ${selectedCard.cardId}`);
    setSelectedCard(null);
  };

  return (
      <div className="flex h-screen w-full bg-background text-foreground">
        {/* <AppSidebar /> */}
        <main className="flex-1 relative overflow-auto">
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
