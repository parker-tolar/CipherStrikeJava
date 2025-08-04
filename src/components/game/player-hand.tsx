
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
    <div className="w-[120px] h-full overflow-x-auto flex flex-row flex-nowrap space-x-2 p-2 bg-card/50 rounded-lg border border-secondary min-h-[140px] whitespace-nowrap">
      {hand.length > 0 ? (
        hand.map((card) => (
          <div
            key={card.id}
            className="flex-shrink-0 inline-block"
          >
            <GameCard 
                card={card}
                isPlayable={isHuman}
                isFaceDown={!isHuman}
                onSelect={() => onSelectCard(card.id)}
                isSelected={selectedCardId === card.id}
                className="min-w-[100px] max-w-[100px]"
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
