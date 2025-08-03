import type { CardData } from '@/lib/types';
import { GameCard } from './game-card';

interface PlayerHandProps {
  hand: CardData[];
  isHuman: boolean;
}

export function PlayerHand({ hand, isHuman }: PlayerHandProps) {
  return (
    <div className="h-48 w-full bg-card/50 rounded-lg p-2 flex items-center justify-center gap-2 border-2 border-dashed border-secondary">
      {hand.length > 0 ? (
        hand.map((card, index) => (
          <div
            key={card.id}
            className="transform transition-transform duration-300 hover:-translate-y-4 hover:z-10"
          >
            <GameCard card={card} isDraggable={isHuman} isFaceDown={!isHuman} />
          </div>
        ))
      ) : (
        <p className="text-muted-foreground text-sm">Empty Hand</p>
      )}
    </div>
  );
}