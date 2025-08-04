'use client';

import { cn } from '@/lib/utils';
import type { CardData } from '@/lib/types';
import { GameCard } from './game-card';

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
        'w-[100px] h-[133px] rounded-lg transition-all duration-300 flex items-center justify-center border-2 border-dashed border-transparent',
        isEnemySlot && 'border-destructive/50',
        card && 'border-solid border-primary/50',
        !card && !isEnemySlot && 'border-secondary/30',
        canInteract && 'cursor-pointer border-solid bg-primary/10 scale-105 shadow-[0_0_15px_rgba(125,249,255,0.5)] hover:bg-primary/20'
      )}
    >
      {card ? (
        <GameCard card={card} isPlayable={false} />
      ) : (
        null
      )}
    </div>
  );
}
