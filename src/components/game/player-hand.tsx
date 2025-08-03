import type { CardData } from '@/lib/types';
import { GameCard } from './game-card';

interface PlayerHandProps {
  hand: CardData[];
  isHuman: boolean;
  onSelectCard: (cardId: string) => void;
  selectedCardId: string | null;
}

export function PlayerHand({ hand, isHuman, onSelectCard, selectedCardId }: PlayerHandProps) {
  return (
    <div className="flex-1 bg-card/50 rounded-lg p-2 flex items-center justify-center gap-1 border-2 border-dashed border-secondary min-h-[140px] w-full max-w-md mx-auto">
      {hand.length > 0 ? (
        hand.map((card, index) => (
          <div
            key={card.id}
            className="transform transition-transform duration-300 hover:-translate-y-2 hover:z-10"
          >
            <GameCard 
                card={card} 
                isPlayable={isHuman} 
                isFaceDown={!isHuman}
                onSelect={() => onSelectCard(card.id)}
                isSelected={selectedCardId === card.id}
            />
          </div>
        ))
      ) : (
        <p className="text-muted-foreground text-xs">Empty Hand</p>
      )}
    </div>
  );
}
