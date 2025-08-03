"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game/game-board";
import AppSidebar from "@/components/app-sidebar";
import { useToast } from "@/hooks/use-toast";
import { type CardData, type PlayerData } from "@/lib/types";
import { INITIAL_CARDS } from "@/lib/initial-cards";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Swords } from "lucide-react";

const initialPlayers: PlayerData[] = [
  {
    id: "player-1",
    name: "You",
    isHuman: true,
    health: 30,
    energy: 10,
    status: "online",
    hand: INITIAL_CARDS.slice(0, 3),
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
    hand: INITIAL_CARDS.slice(3, 6),
    slots: {
      "slot-1": null,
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
    hand: INITIAL_CARDS.slice(1, 4),
    slots: {
      "slot-1": null,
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
    hand: INITIAL_CARDS.slice(2, 5),
    slots: {
      "slot-1": null,
      "slot-2": null,
      "slot-3": null,
    },
    color: "green-400",
  },
];


export default function Home() {
  const [players, setPlayers] = useState<PlayerData[]>(initialPlayers);
  const [selectedCard, setSelectedCard] = useState<{cardId: string, playerId: string} | null>(null);
  const { toast } = useToast();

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
        
        toast({
          title: "Card Played!",
          description: `${cardToPlace.name} has been deployed.`,
        });

        return newPlayers;
    });
  };
  
  const handleEndTurn = () => {
    console.log("Turn ended");
    // Future game logic here
  };


  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
           <main className="flex-1 p-2 md:p-4 lg:p-6 overflow-y-auto relative">
             <GameBoard
                players={players}
                onSelectCard={handleSelectCard}
                onSelectSlot={handleSelectSlot}
                selectedCardId={selectedCard?.cardId ?? null}
            />
             <div className="absolute bottom-4 right-4">
                <Button onClick={handleEndTurn} className="font-headline">
                  <Swords className="mr-2 h-4 w-4" />
                  End Turn
                </Button>
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
