
'use client';

import { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GameCard } from './game-card';
import type { GameCardData } from '@/lib/types';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface CardPeekDialogProps {
  isOpen: boolean;
  cards: GameCardData[];
  deckType: 'battleDeck' | 'survivalDeck';
  onConfirm: (reorderedCards: GameCardData[], drawCount: number) => void;
  drawAmount: number;
}

export function CardPeekDialog({ isOpen, cards, deckType, onConfirm, drawAmount }: CardPeekDialogProps) {
  const [orderedCards, setOrderedCards] = useState<GameCardData[]>(cards);

  const moveCard = useCallback((index: number, direction: 'left' | 'right') => {
    setOrderedCards(currentCards => {
      const newCards = [...currentCards];
      const targetIndex = direction === 'left' ? index - 1 : index + 1;

      if (targetIndex >= 0 && targetIndex < newCards.length) {
        [newCards[index], newCards[targetIndex]] = [newCards[targetIndex], newCards[index]];
      }
      
      return newCards;
    });
  }, []);

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Peek at your {deckType === 'battleDeck' ? 'Battle' : 'Survival'} Deck</DialogTitle>
          <DialogDescription>
            Review the top {cards.length} cards of your deck. You may reorder them. You will then draw {drawAmount} card(s).
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-center items-center gap-4 p-4 min-h-[200px]">
          {orderedCards.map((card, index) => (
            <div key={card.id} className="flex flex-col items-center gap-2">
              <GameCard card={card} isPlayable={false} />
              <div className="flex items-center gap-2">
                <Button size="icon" variant="outline" onClick={() => moveCard(index, 'left')} disabled={index === 0}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-mono">{index + 1}</span>
                <Button size="icon" variant="outline" onClick={() => moveCard(index, 'right')} disabled={index === orderedCards.length - 1}>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button onClick={() => onConfirm(orderedCards, drawAmount)}>
            Confirm Order and Draw
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
