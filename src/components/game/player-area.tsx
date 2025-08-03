import type { PlayerData } from '@/lib/types';
import { PlayerHand } from './player-hand';
import { CardSlot } from './card-slot';
import { User, Heart, Zap, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlayerAreaProps {
  player: PlayerData;
  onSelectCard: (cardId: string, playerId: string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  selectedCardId: string | null;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export function PlayerArea({ player, onSelectCard, onSelectSlot, selectedCardId, position }: PlayerAreaProps) {
  const isLeft = position.includes('left');

  const layoutClasses = {
    'bottom-left': 'flex-row items-end',
    'bottom-right': 'flex-row-reverse items-end',
    'top-left': 'flex-row items-start',
    'top-right': 'flex-row-reverse items-start',
  };

  const handAndSlotsOrder = position.includes('top') ? 'flex-col-reverse' : 'flex-col';

  return (
    <div className={cn("flex items-center gap-4", layoutClasses[position])}>
      {/* Cipher and Stats */}
      <div className={cn("flex flex-col items-center gap-2", isLeft ? 'order-first' : 'order-last')}>
        <div className="w-20 h-20 rounded-full bg-secondary border-2 border-primary flex items-center justify-center">
          <User className="w-10 h-10 text-primary" />
        </div>
        <div className="pentagon bg-card p-4 w-28 h-28 flex flex-col items-center justify-center text-xs">
          <span className="font-bold text-primary">{player.name}</span>
           <div className="flex items-center gap-1 mt-1">
            <Heart className="w-3 h-3 text-red-500" />
            <span className="font-bold">{player.health}</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-yellow-500" />
            <span className="font-bold">{player.energy}</span>
          </div>
        </div>
      </div>
      
      {/* Hand and Slots */}
      <div className={cn("flex gap-2", handAndSlotsOrder)}>
          <div className="grid grid-cols-3 gap-1 min-w-[312px]">
              {Object.entries(player.slots).map(([id, card]) => (
                  <CardSlot
                      key={id}
                      id={id}
                      card={card}
                      onClick={() => onSelectSlot(id, player.id)}
                      isEnemySlot={!player.isHuman}
                      isSelectable={!!selectedCardId && player.isHuman}
                  />
              ))}
          </div>
           <PlayerHand
              hand={player.hand}
              isHuman={player.isHuman}
              onSelectCard={(cardId) => onSelectCard(cardId, player.id)}
              selectedCardId={selectedCardId}
          />
      </div>
    </div>
  );
}
