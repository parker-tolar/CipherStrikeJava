"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game/game-board";
import { PlayerHand } from "@/components/game/player-hand";
import AppSidebar from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { type CardData } from "@/lib/types";
import { INITIAL_CARDS } from "@/lib/initial-cards";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Swords } from "lucide-react";

export default function Home() {
  const { toast } = useToast();

  const [hand, setHand] = useState<CardData[]>(() =>
    INITIAL_CARDS.slice(0, 5)
  );
  const [playerSlots, setPlayerSlots] = useState<{ [key: string]: CardData | null }>({
    "player-1": null,
    "player-2": null,
    "player-3": null,
  });
  const [enemySlots, setEnemySlots] = useState<{ [key: string]: CardData | null }>({
    "enemy-1": INITIAL_CARDS[5],
    "enemy-2": INITIAL_CARDS[6],
    "enemy-3": null,
  });
  const [enemyHealth, setEnemyHealth] = useState(30);
  const [playerHealth, setPlayerHealth] = useState(30);

  const handleDropCard = (cardId: string, slotId: string) => {
    const card = hand.find((c) => c.id === cardId);
    if (!card || playerSlots[slotId]) return;

    setHand((prevHand) => prevHand.filter((c) => c.id !== cardId));
    setPlayerSlots((prevSlots) => ({ ...prevSlots, [slotId]: card }));

    toast({
      title: "Card Placed",
      description: `${card.name} has been deployed to slot ${slotId}.`,
    });
  };

  const handleEndTurn = () => {
    // Player attacks
    let playerAttack = 0;
    Object.values(playerSlots).forEach(card => {
      if(card) playerAttack += card.attack;
    });

    if (playerAttack > 0) {
      setEnemyHealth(h => Math.max(0, h - playerAttack));
      toast({
        title: "Combat Phase",
        description: `Your units dealt ${playerAttack} damage! Enemy health: ${Math.max(0, enemyHealth - playerAttack)}`,
      });
    }

    // Enemy attacks
    let enemyAttack = 0;
    Object.values(enemySlots).forEach(card => {
        if(card) enemyAttack += card.attack;
    });

    if (enemyAttack > 0) {
        setPlayerHealth(h => Math.max(0, h - enemyAttack));
        toast({
            title: "Enemy Phase",
            variant: "destructive",
            description: `Enemy units dealt ${enemyAttack} damage! Your health: ${Math.max(0, playerHealth - enemyAttack)}`,
        });
    }

    if (enemyHealth - playerAttack <= 0) {
        toast({ title: "Victory!", description: "You have defeated the enemy!" });
    }
    if (playerHealth - enemyAttack <= 0) {
        toast({ title: "Defeat!", variant: "destructive", description: "Your base has been destroyed." });
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
          <header className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Player HP</span>
                <span className="text-lg font-bold text-primary">{playerHealth}</span>
              </div>
               <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Enemy HP</span>
                <span className="text-lg font-bold text-destructive">{enemyHealth}</span>
              </div>
            </div>
            <Button onClick={handleEndTurn} className="font-headline">
              <Swords className="mr-2 h-4 w-4" />
              End Turn
            </Button>
          </header>

          <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
            <GameBoard
              playerSlots={playerSlots}
              enemySlots={enemySlots}
              onDropCard={handleDropCard}
            />
          </main>

          <footer className="border-t border-border p-4 bg-background/80 backdrop-blur-sm flex-shrink-0">
            <PlayerHand hand={hand} />
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
