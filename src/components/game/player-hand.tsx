import type { CardData } from '@/lib/types';
import { GameCard } from './game-card';

interface PlayerHandProps {
  hand: CardData[];
}

export function PlayerHand({ hand }: PlayerHandProps) {
  return (
    <div>
      <h3 className="text-center mb-4 font-headline text-lg tracking-widest text-muted-foreground">YOUR HAND</h3>
      <div className="flex justify-center items-center gap-4 h-[220px]">
        {hand.length > 0 ? (
          hand.map((card, index) => (
            <div key={card.id} className="transform transition-transform duration-300 hover:-translate-y-4 hover:z-10">
              <GameCard card={card} isDraggable={true} />
            </div>
          ))
        ) : (
          <p className="text-muted-foreground">No cards in hand.</p>
        )}
      </div>
    </div>
  );
}
