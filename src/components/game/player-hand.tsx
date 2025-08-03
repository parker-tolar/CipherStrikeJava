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
    <div className="w-[120px] overflow-x-auto flex flex-row flex-nowrap space-x-2 p-2 bg-card/50 rounded-lg border-2 border-dashed border-secondary min-h-[140px]">
      {hand.length > 0 ? (
        hand.map((card) => (
          <div
            key={card.id}
            className="flex-shrink-0 transform transition-transform duration-300 hover:-translate-y-2 hover:z-10"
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
        <div className="w-full flex items-center justify-center">
            <p className="text-muted-foreground text-xs">Empty Hand</p>
        </div>
      )}
    </div>
  );
}
