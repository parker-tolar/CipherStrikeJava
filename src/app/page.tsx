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
    slots: {
      "slot-1": null,
      "slot-2": null,
      "slot-3": null,
    },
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
    slots: {
      "slot-1": null,
      "slot-2": null,
      "slot-3": null,
    },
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
    slots: {
      "slot-1": null,
      "slot-2": null,
      "slot-3": null,
    },
    color: "blue",
  },
  {
    id: "glitch",
    name: "Glitch",
    isHuman: false,
    health: 30,
    energy: 10,
    corePower: 5,
    status: "online",
    hand: INITIAL_CARDS.slice(2, 5),
    slots: {
      "slot-1": null,
      "slot-2": null,
      "slot-3": null,
    },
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

    setPlayers(prevPlayers => {
        const newPlayers = [...prevPlayers];
        const playerIndex = newPlayers.findIndex(p => p.id === selectedCard.playerId);
        if (playerIndex === -1) return prevPlayers;

        const player = { ...newPlayers[playerIndex] };
        const cardIndex = player.hand.findIndex(c => c.id === selectedCard.cardId);

        if (cardIndex === -1 || player.slots[slotId]) {
            setSelectedCard(null);
            return prevPlayers;
        };
        
        const cardToPlace = player.hand[cardIndex];

        // Place card in slot and remove from hand
        const newHand = [...player.hand];
        newHand.splice(cardIndex, 1);
        const newSlots = { ...player.slots, [slotId]: cardToPlace };

        newPlayers[playerIndex] = { ...player, hand: newHand, slots: newSlots };
        
        setSelectedCard(null);
        
        return newPlayers;
    });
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
