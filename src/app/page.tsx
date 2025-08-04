
"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game/game-board";
import { type PlayerState, type GameState, type MinionState } from "@/lib/types";
import { ALL_CARDS } from "@/lib/initial-cards";
import { cipherCards } from "@/lib/card-data/cipher-cards";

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
    hand: ALL_CARDS.slice(0, 5),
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
    hand: ALL_CARDS.slice(5, 10),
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
    hand: ALL_CARDS.slice(10, 15),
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
    hand: ALL_CARDS.slice(15, 20),
    color: "yellow",
    cipher: cipherCards.find(c => c.id === 'cipher-3')!,
    cipherAscended: false,
    cipherAbilityUsed: false,
  },
];

const initialMinions: MinionState[] = [
  // Player 1 (bottom-left)
  { id: 'minion-bl-1', hp: 6, maxHp: 6, slotId: 'slot-bl-1' },
  { id: 'minion-bl-2', hp: 12, maxHp: 12, slotId: 'slot-bl-2' },
  // Player 2 (top-left)
  { id: 'minion-tl-1', hp: 6, maxHp: 6, slotId: 'slot-tl-1' },
  { id: 'minion-tl-2', hp: 12, maxHp: 12, slotId: 'slot-tl-2' },
  // Player 3 (top-right)
  { id: 'minion-tr-1', hp: 6, maxHp: 6, slotId: 'slot-tr-1' },
  { id: 'minion-tr-2', hp: 12, maxHp: 12, slotId: 'slot-tr-2' },
  // Player 4 (bottom-right)
  { id: 'minion-br-1', hp: 6, maxHp: 6, slotId: 'slot-br-1' },
  { id: 'minion-br-2', hp: 12, maxHp: 12, slotId: 'slot-br-2' },
];

const initialGameState: GameState = {
  titanHP: 100,
  veilIntegrity: 100,
  corePower: 100,
  veilTargetable: false,
  currentPhase: "PlayerTurn",
  currentPlayerId: "wesnik",
  minions: initialMinions,
};

export default function Home() {
  const [players, setPlayers] = useState<PlayerState[]>(initialPlayers);
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [selectedCardId, setSelectedCard] = useState<string | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  
  const handleSelectCard = (cardId: string, playerId: string) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    
    const player = players.find(p => p.id === playerId);
    if (!player) return;

    const card = player.hand.find(c => c.id === cardId);
    if (!card || card.cost > player.currentEE) {
        console.log("Not enough EE or card not found");
        setSelectedCard(null);
        setSelectedPlayerId(null);
        return;
    }
    
    setSelectedCard(prevId => prevId === cardId ? null : cardId);
    setSelectedPlayerId(playerId);
  };
  
  const handlePlayCard = (cardId: string, playerId: string) => {
    setPlayers(prevPlayers => {
        return prevPlayers.map(p => {
            if (p.id === playerId) {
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
    setSelectedPlayerId(null);
  };

  const handleUseCipherAbility = (playerId: string) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;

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

  const handleAscendCipher = (playerId: string) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;

    setPlayers(prevPlayers => prevPlayers.map(p => {
      if (p.id === playerId && !p.cipherAscended && p.currentEE >= 10) {
        console.log(`Player ${p.id} ascended their Cipher: ${p.cipher.back.name}`);
        return {
          ...p,
          currentEE: p.currentEE - 10,
          cipherAscended: true,
        };
      }
      return p;
    }));
  };

  const handleEndTurn = (playerId: string) => {
    if (gameState.currentPhase !== 'PlayerTurn') return;
    
    console.log(`Player ${playerId} is ready.`);
    
    // In a real game, you'd check if ALL players are ready.
    // For now, we'll just log it. The phase change will be handled by a master "End All Turns" button later.
    
    // Logic for the end of the current player's turn
    setPlayers(prevPlayers => prevPlayers.map(p => {
      if (p.id === playerId) {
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
    
    // The game phase will now be advanced by a separate mechanism,
    // once all players have indicated they are ready.
    // For now, we stay in PlayerTurn.
  };

  // This is a placeholder for dropping a card on a slot
  const handleSelectSlot = (slotId: string) => {
    if (!selectedCardId || !selectedPlayerId) return;
    
    console.log(`Card ${selectedCardId} from player ${selectedPlayerId} placed in slot ${slotId}`);
    handlePlayCard(selectedCardId, selectedPlayerId);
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
              onAscendCipher={handleAscendCipher}
              onEndTurn={handleEndTurn}
              selectedCardId={selectedCardId}
              selectedPlayerId={selectedPlayerId}
            />
          </div>
        </main>
      </div>
  );
}
