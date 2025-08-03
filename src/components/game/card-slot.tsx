'use client';

import { cn } from '@/lib/utils';
import type { CardData } from '@/lib/types';
import { GameCard } from './game-card';
import { ShieldPlus } from 'lucide-react';

interface CardSlotProps {
  id: string;
  card: CardData | null;
  onClick: () => void;
  isEnemySlot?: boolean;
  isSelectable?: boolean;
}

export function CardSlot({ id, card, onClick, isEnemySlot = false, isSelectable = false }: CardSlotProps) {
  
  const canInteract = !card && !isEnemySlot && isSelectable;

  return (
    <div
      id={id}
      onClick={onClick}
      className={cn(
        'w-full h-full min-h-[133px] aspect-[3/4] rounded-lg border-2 border-dashed transition-all duration-300 flex items-center justify-center',
        isEnemySlot ? 'border-destructive/50' : 'border-primary/50',
        canInteract && 'cursor-pointer border-solid bg-primary/10 scale-105 shadow-[0_0_15px_rgba(125,249,255,0.5)] hover:bg-primary/20',
        card && 'border-solid'
      )}
    >
      {card ? (
        <GameCard card={card} isPlayable={false} />
      ) : (
        !isEnemySlot && (
          <div className="text-center text-muted-foreground p-1">
            <ShieldPlus className="mx-auto h-6 w-6" />
            <p className="mt-1 text-[10px] font-semibold">{ isSelectable ? 'Place Card' : 'Slot'}</p>
          </div>
        )
      )}
    </div>
  );
}
