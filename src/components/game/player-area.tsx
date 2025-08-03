import type { PlayerData, CardData } from '@/lib/types';
import { PlayerHand } from './player-hand';
import { CardSlot } from './card-slot';
import { User, Heart, Zap, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';

interface PlayerAreaProps {
  player: PlayerData;
  onDropCard: (cardId: string, slotId: string, playerId: string) => void;
  position: 'player-one' | 'player-two' | 'player-three' | 'player-four';
}

const positionClasses = {
    'player-one': 'items-start justify-start text-left', // Bottom-left
    'player-two': 'items-start justify-end text-right', // Top-left
    'player-three': 'items-end justify-end text-right', // Top-right
    'player-four': 'items-end justify-start text-left', // Bottom-right
};

export function PlayerArea({ player, onDropCard, position }: PlayerAreaProps) {
    const isTop = position === 'player-two' || 'player-three';
    const isLeft = position === 'player-one' || 'player-two';
    
    const layoutStyle: React.CSSProperties = isTop 
        ? { flexDirection: 'column-reverse' } 
        : { flexDirection: 'column' };

  return (
    <div className={cn("w-full h-full flex gap-4 p-4", isLeft ? 'flex-row' : 'flex-row-reverse')} >
        {/* Cipher and Stats */}
        <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full bg-secondary border-2 border-primary flex items-center justify-center">
                <User className="w-12 h-12 text-primary"/>
            </div>
            <div className="pentagon bg-card p-4 w-32 h-32 flex flex-col items-center justify-center text-xs">
                 <Badge variant="outline" className={`border-none text-xs px-1.5 py-0.5 bg-${player.color}`}>
                     {player.name}
                </Badge>
                <div className="flex items-center gap-2 mt-2">
                    <Heart className="w-4 h-4 text-red-500"/>
                    <span className="font-bold">{player.health}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-500"/>
                    <span className="font-bold">{player.energy}</span>
                </div>
                 <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-500"/>
                    <span className="font-bold">{player.status}</span>
                </div>
            </div>
        </div>

        {/* Hand and Slots */}
        <div className="flex-1 flex gap-4" style={layoutStyle}>
            {/* Player Hand */}
            <PlayerHand hand={player.hand} isHuman={player.isHuman}/>

            {/* Card Slots */}
            <div className="grid grid-cols-3 gap-2 flex-1">
                {Object.entries(player.slots).map(([id, card]) => (
                    <CardSlot 
                        key={id} 
                        id={id} 
                        card={card} 
                        onDrop={(cardId) => onDropCard(cardId, id, player.id)}
                        isEnemySlot={!player.isHuman}
                    />
                ))}
            </div>
        </div>
    </div>
  );
}
