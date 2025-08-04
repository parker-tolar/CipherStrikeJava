import type { PlayerData } from '@/lib/types';
import { PlayerHand } from './player-hand';
import { CardSlot } from './card-slot';
import { User, Heart, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlayerAreaProps {
  player: PlayerData;
  onSelectCard: (cardId: string, playerId: string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  selectedCardId: string | null;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export function PlayerArea({ player, onSelectCard, onSelectSlot, selectedCardId, position }: PlayerAreaProps) {
  const isTop = position.includes('top');
  
  const layoutClasses = {
    'bottom-left': 'items-start',
    'bottom-right': 'items-end',
    'top-left': 'items-start',
    'top-right': 'items-end',
  };

  const contentOrder = {
    'bottom-left': 'flex-col',
    'bottom-right': 'flex-col',
    'top-left': 'flex-col-reverse',
    'top-right': 'flex-col-reverse',
  }

  const cipherAndStatsOrder = position.includes('left') ? 'flex-row' : 'flex-row-reverse';

  return (
    <div className={cn("flex w-full h-full", layoutClasses[position], contentOrder[position])}>
      
      <div className={cn("flex gap-4 items-center", cipherAndStatsOrder)}>
        <div className="w-16 h-16 rounded-full bg-secondary border-2 border-primary flex items-center justify-center shrink-0">
          <User className="w-8 h-8 text-primary" />
        </div>
        <div className="flex flex-col gap-y-1">
          <span className="font-bold text-primary truncate">{player.name}</span>
           <div className="flex items-center gap-2 text-xs">
            <Heart className="w-3 h-3 text-red-500" />
            <span className="font-bold">{player.health}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Zap className="w-3 h-3 text-yellow-500" />
            <span className="font-bold">{player.energy}</span>
          </div>
        </div>
      </div>

      <div className={cn("flex gap-2", position.includes('left') ? 'flex-row' : 'flex-row-reverse' )}>
        <PlayerHand
          hand={player.hand}
          isHuman={player.isHuman}
          onSelectCard={(cardId) => onSelectCard(cardId, player.id)}
          selectedCardId={selectedCardId}
        />
        <div className="grid grid-cols-3 gap-1">
            {Object.keys(player.slots).map((slotId) => (
                <CardSlot
                    key={slotId}
                    id={slotId}
                    card={player.slots[slotId]}
                    onClick={() => onSelectSlot(slotId, player.id)}
                    isSelectable={!!selectedCardId && player.isHuman}
                />
            ))}
        </div>
      </div>
    </div>
  );
}
