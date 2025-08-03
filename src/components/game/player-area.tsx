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
    'bottom-left': 'flex-col items-start',
    'bottom-right': 'flex-col items-end text-right',
    'top-left': 'flex-col-reverse items-start',
    'top-right': 'flex-col-reverse items-end text-right',
  };

  const handAndSlotsOrder = {
    'bottom-left': 'flex-row items-end',
    'bottom-right': 'flex-row-reverse items-end',
    'top-left': 'flex-row items-start',
    'top-right': 'flex-row-reverse items-start',
  };

  const cipherAndStatsOrder = position.includes('left') ? 'flex-row' : 'flex-row-reverse';

  return (
    <div className={cn("flex w-full h-full gap-2", layoutClasses[position])}>
      <div className={cn("flex gap-2", handAndSlotsOrder[position])}>
        <PlayerHand
          hand={player.hand}
          isHuman={player.isHuman}
          onSelectCard={(cardId) => onSelectCard(cardId, player.id)}
          selectedCardId={selectedCardId}
        />
        
        <div className={cn("flex items-center gap-2", cipherAndStatsOrder)}>
            <div className="w-16 h-16 rounded-full bg-secondary border-2 border-primary flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div className="pentagon bg-card p-4 w-32 h-24 flex flex-col items-center justify-center text-xs">
              <span className="font-bold text-primary truncate">{player.name}</span>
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

        <div className="grid grid-cols-3 min-w-[312px] gap-1">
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
