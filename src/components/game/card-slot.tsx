'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { CardData } from '@/lib/types';
import { GameCard } from './game-card';
import { ShieldPlus } from 'lucide-react';

interface CardSlotProps {
  id: string;
  card: CardData | null;
  onDrop: (cardId: string, slotId: string) => void;
  isEnemySlot?: boolean;
}

export function CardSlot({ id, card, onDrop, isEnemySlot = false }: CardSlotProps) {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!card && !isEnemySlot) {
      setIsOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(false);
    if (!card && !isEnemySlot) {
      const cardId = e.dataTransfer.getData('cardId');
      onDrop(cardId, id);
    }
  };

  return (
    <div
      id={id}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'aspect-[3/4] rounded-lg border-2 border-dashed transition-all duration-300 flex items-center justify-center',
        isEnemySlot ? 'border-destructive/50' : 'border-primary/50',
        isOver && 'border-solid bg-primary/10 scale-105 shadow-[0_0_15px_rgba(125,249,255,0.5)]',
        card && 'border-solid'
      )}
    >
      {card ? (
        <GameCard card={card} isDraggable={false} />
      ) : (
        !isEnemySlot && (
          <div className="text-center text-muted-foreground">
            <ShieldPlus className="mx-auto h-12 w-12" />
            <p className="mt-2 text-sm font-semibold">Drop Card Here</p>
          </div>
        )
      )}
    </div>
  );
}
