import type { PlayerData } from '@/lib/types';
import { PlayerHand } from './player-hand';
import { CardSlot } from './card-slot';
import { User, Heart, Zap, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';

interface PlayerAreaProps {
  player: PlayerData;
  onSelectCard: (cardId: string, playerId: string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  selectedCardId: string | null;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

const positionClasses = {
    'top-left': 'items-start justify-start flex-col-reverse',
    'top-right': 'items-end justify-start flex-col-reverse',
    'bottom-left': 'items-start justify-end flex-col',
    'bottom-right': 'items-end justify-end flex-col',
};

const layoutClasses = {
    'top-left': 'flex-row',
    'top-right': 'flex-row-reverse',
    'bottom-left': 'flex-row',
    'bottom-right': 'flex-row-reverse',
}

export function PlayerArea({ player, onSelectCard, onSelectSlot, selectedCardId, position }: PlayerAreaProps) {
    const posClass = positionClasses[position];
    const layoutClass = layoutClasses[position];
    
  return (
    <div className={cn("w-full h-full flex gap-4 p-2", posClass)}>
        <div className={cn("flex gap-2 w-full", layoutClass)}>
            {/* Cipher and Stats */}
            <div className="flex flex-col items-center gap-2">
                <div className="w-20 h-20 rounded-full bg-secondary border-2 border-primary flex items-center justify-center">
                    <User className="w-10 h-10 text-primary"/>
                </div>
                <div className="pentagon bg-card p-2 w-28 h-28 flex flex-col items-center justify-center text-xs">
                    <Badge variant="outline" className={cn("border-none text-xs px-1.5 py-0.5", `bg-${player.color}`)}>
                        {player.name}
                    </Badge>
                    <div className="flex items-center gap-1 mt-1">
                        <Heart className="w-3 h-3 text-red-500"/>
                        <span className="font-bold">{player.health}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-yellow-500"/>
                        <span className="font-bold">{player.energy}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Shield className="w-3 h-3 text-blue-500"/>
                        <span className="font-bold text-[10px]">{player.status}</span>
                    </div>
                </div>
            </div>

            {/* Card Slots */}
            <div className="grid grid-cols-3 gap-1 flex-1">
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
        </div>

        {/* Player Hand */}
        <PlayerHand 
            hand={player.hand} 
            isHuman={player.isHuman}
            onSelectCard={(cardId) => onSelectCard(cardId, player.id)}
            selectedCardId={selectedCardId}
        />
    </div>
  );
}
