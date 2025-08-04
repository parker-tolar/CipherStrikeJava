import type { GameCardData } from '@/lib/types';
import { GameCard } from './game-card';
import { cn } from '@/lib/utils';

interface PlayerHandProps {
  hand: GameCardData[];
  isHuman: boolean;
  onSelectCard: (cardId: string) => void;
  selectedCardId: string | null;
  playerColor: string;
  currentEE: number;
  isCurrentPlayer: boolean;
}

export function PlayerHand({ hand, isHuman, onSelectCard, selectedCardId, playerColor, currentEE, isCurrentPlayer }: PlayerHandProps) {
  return (
    <div 
      data-color={playerColor}
      className={cn(
      "w-full h-full space-x-2 p-2 bg-card/50 rounded-lg border min-h-[140px] whitespace-nowrap",
      "data-[color=green]:border-green-500/50 data-[color=red]:border-red-500/50 data-[color=blue]:border-blue-500/50 data-[color=yellow]:border-yellow-500/50"
    )}>
      {hand.length > 0 ? (
        hand.map((card) => {
          const canPlay = isHuman && isCurrentPlayer && currentEE >= card.cost;
          return (
            <div
              key={card.id}
              className="flex-shrink-0 inline-block"
            >
              <GameCard 
                  card={card}
                  isPlayable={canPlay}
                  isFaceDown={!isHuman}
                  onSelect={() => canPlay && onSelectCard(card.id)}
                  isSelected={selectedCardId === card.id}
                  className="min-w-[100px] max-w-[100px]"
              />
            </div>
          )
        })
      ) : (
        <div className="w-full flex items-center justify-center">
            <p className="text-muted-foreground text-xs">Empty Hand</p>
        </div>
      )}
    </div>
  );
}
