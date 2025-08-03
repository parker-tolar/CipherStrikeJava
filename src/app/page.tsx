"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game/game-board";
import AppSidebar from "@/components/app-sidebar";
import { useToast } from "@/hooks/use-toast";
import { type CardData, type PlayerData } from "@/lib/types";
import { INITIAL_CARDS } from "@/lib/initial-cards";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

const initialPlayers: PlayerData[] = [
  {
    id: "player-1",
    name: "You",
    isHuman: true,
    health: 30,
    energy: 10,
    status: "online",
    hand: INITIAL_CARDS.slice(0, 5),
    slots: {
      "slot-1": null,
      "slot-2": null,
      "slot-3": null,
    },
    color: "primary",
  },
  {
    id: "player-2",
    name: "Jynx",
    isHuman: false,
    health: 30,
    energy: 10,
    status: "online",
    hand: [],
    slots: {
      "slot-1": INITIAL_CARDS[5],
      "slot-2": null,
      "slot-3": null,
    },
    color: "destructive",
  },
  {
    id: "player-3",
    name: "Vyper",
    isHuman: false,
    health: 30,
    energy: 10,
    status: "online",
    hand: [],
    slots: {
      "slot-1": INITIAL_CARDS[6],
      "slot-2": null,
      "slot-3": null,
    },
    color: "yellow-400",
  },
  {
    id: "player-4",
    name: "Glitch",
    isHuman: false,
    health: 30,
    energy: 10,
    status: "online",
    hand: [],
    slots: {
      "slot-1": null,
      "slot-2": null,
      "slot-3": null,
    },
    color: "green-400",
  },
];


export default function Home() {
  const { toast } = useToast();
  const [players, setPlayers] = useState<PlayerData[]>(initialPlayers);

  const handleDropCard = (cardId: string, slotId: string, playerId: string) => {
    let cardName = 'Card';
    setPlayers(prevPlayers => {
        const newPlayers = [...prevPlayers];
        const playerIndex = newPlayers.findIndex(p => p.id === playerId);
        if (playerIndex === -1) return prevPlayers;

        const player = newPlayers[playerIndex];
        const card = player.hand.find(c => c.id === cardId);

        if (!card || player.slots[slotId]) return prevPlayers;

        cardName = card.name;

        const newHand = player.hand.filter(c => c.id !== cardId);
        const newSlots = { ...player.slots, [slotId]: card };

        newPlayers[playerIndex] = { ...player, hand: newHand, slots: newSlots };
        
        return newPlayers;
    });

    toast({
        title: "Card Placed",
        description: `${cardName} has been deployed.`,
    });
  };

  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
           <main className="flex-1 p-2 md:p-4 lg:p-6 overflow-y-auto">
             <GameBoard
                players={players}
                onDropCard={handleDropCard}
            />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
