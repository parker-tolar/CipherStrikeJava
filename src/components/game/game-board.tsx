import type { PlayerData } from '@/lib/types';
import { PlayerArea } from './player-area';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Swords } from 'lucide-react';

interface GameBoardProps {
  players: PlayerData[];
  onSelectCard: (cardId: string, playerId:string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  selectedCardId: string | null;
}

const Diamond = ({ className, children }: { className?: string, children?: React.ReactNode }) => (
    <div className={cn(
      'diamond bg-secondary/20 border-2 border-dashed border-cyan-700/50 flex items-center justify-center bg-cyan-400/10 hover:ring-2 hover:ring-cyan-500 transition-all', 
      className
    )}>
        {children && <div className="text-muted-foreground font-headline text-xs">{children}</div>}
    </div>
);

const Hud = ({ className }: { className?: string }) => (
    <div className={cn('clip-trapezoid bg-secondary/20 border-2 border-dashed border-secondary/50', className)}></div>
);

export function GameBoard({ players, onSelectCard, onSelectSlot, selectedCardId }: GameBoardProps) {
  const [player1, player2, player3, player4] = players;

  const handleEndTurn = () => {
    console.log("Turn ended");
    // Future game logic here
  };

  return (
    <div className="w-full h-full p-4">
        <div className="grid grid-cols-7 grid-rows-7 w-full h-full gap-2 relative">
            {/* Player Areas */}
            <div className="col-start-1 row-start-1 col-span-2 row-span-2">
                <PlayerArea player={player2} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="top-left" />
            </div>
            <div className="col-start-6 row-start-1 col-span-2 row-span-2">
                <PlayerArea player={player3} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="top-right" />
            </div>
            <div className="col-start-1 row-start-6 col-span-2 row-span-2">
                 <PlayerArea player={player1} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="bottom-left" />
            </div>
            <div className="col-start-6 row-start-6 col-span-2 row-span-2">
                 <PlayerArea player={player4} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="bottom-right" />
            </div>

             {/* Top and Bottom HUDs */}
            <div className="col-start-3 row-start-1 col-span-3 flex items-center justify-center">
                <Hud className="w-full h-16" />
            </div>
            <div className="col-start-3 row-start-7 col-span-3 flex items-center justify-center">
                <Hud className="w-full h-16" />
            </div>

            {/* Minion Paths (Enemy Slots) */}
            <div className="col-start-4 row-start-2 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
            <div className="col-start-2 row-start-4 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
            <div className="col-start-6 row-start-4 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
            <div className="col-start-4 row-start-6 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>

            <div className="col-start-3 row-start-3 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
            <div className="col-start-5 row-start-3 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
            <div className="col-start-3 row-start-5 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
            <div className="col-start-5 row-start-5 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
            
            {/* Center Spawn */}
            <div className="col-start-4 row-start-4 flex items-center justify-center">
                <Diamond className="w-24 h-24 bg-primary/10 border-primary/50">
                    Spawn
                </Diamond>
            </div>
        </div>
        <div className="absolute bottom-4 right-4 z-20">
          <Button onClick={handleEndTurn} className="font-headline">
            <Swords className="mr-2 h-4 w-4" />
            End Turn
          </Button>
        </div>
    </div>
  );
}
