import type { PlayerData, CardData } from '@/lib/types';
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
  position: 'player-one' | 'player-two' | 'player-three' | 'player-four';
}

const positionClasses = {
    'player-one': { // Bottom-left
      container: 'items-end justify-start',
      main: 'flex-row items-end',
      stats: 'items-center',
      handAndSlots: 'flex-col items-start',
    }, 
    'player-two': { // Top-left
      container: 'items-start justify-start',
      main: 'flex-row items-start',
      stats: 'items-center',
      handAndSlots: 'flex-col-reverse items-start',
    },
    'player-three': { // Top-right
      container: 'items-start justify-end',
      main: 'flex-row-reverse items-start',
      stats: 'items-center',
      handAndSlots: 'flex-col-reverse items-end',
    },
    'player-four': { // Bottom-right
      container: 'items-end justify-end',
      main: 'flex-row-reverse items-end',
      stats: 'items-center',
      handAndSlots: 'flex-col items-end',
    },
};

export function PlayerArea({ player, onSelectCard, onSelectSlot, selectedCardId, position }: PlayerAreaProps) {
    const layout = positionClasses[position];
    
  return (
    <div className={cn("w-full h-full flex flex-col gap-2 p-1", layout.container)}>

        <div className={cn("flex gap-2", layout.main)}>
            {/* Cipher and Stats */}
            <div className={cn("flex flex-col gap-2", layout.stats)}>
                <div className="w-20 h-20 rounded-full bg-secondary border-2 border-primary flex items-center justify-center">
                    <User className="w-10 h-10 text-primary"/>
                </div>
                <div className="pentagon bg-card p-2 w-28 h-28 flex flex-col items-center justify-center text-xs">
                     <Badge variant="outline" className={`border-none text-xs px-1.5 py-0.5 bg-${player.color}`}>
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

            {/* Hand and Slots */}
            <div className={cn("flex-1 flex gap-2", layout.handAndSlots)}>
                {/* Player Hand */}
                <PlayerHand 
                    hand={player.hand} 
                    isHuman={player.isHuman}
                    onSelectCard={(cardId) => onSelectCard(cardId, player.id)}
                    selectedCardId={selectedCardId}
                />

                {/* Card Slots */}
                <div className="grid grid-cols-3 gap-1">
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
        </div>
    </div>
  );
}
