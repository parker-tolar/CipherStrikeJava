import type { PlayerData } from '@/lib/types';
import { PlayerArea } from './player-area';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Swords } from 'lucide-react';

const Diamond = ({ className, children }: { className?: string, children?: React.ReactNode }) => (
    <div className={cn(
      'diamond bg-secondary/20 border-2 border-dashed border-cyan-700/50 flex items-center justify-center bg-cyan-400/10 hover:ring-2 hover:ring-cyan-500 transition-all w-16 h-16', 
      className
    )}>
        {children && <div className="text-muted-foreground font-headline text-xs">{children}</div>}
    </div>
);

const Hud = ({ className }: { className?: string }) => (
    <div className={cn('clip-trapezoid bg-secondary/20 border-2 border-dashed border-secondary/50', className)}></div>
);

const battlefieldSlots = [
  // Top-left lane (Jynx)
  { x: -1, y: 1, id: 'slot-tl-1' },
  { x: -2, y: 2, id: 'slot-tl-2' },
  { x: -3, y: 3, id: 'slot-tl-3' },

  // Top-right lane (Vyper)
  { x: 1, y: 1, id: 'slot-tr-1' },
  { x: 2, y: 2, id: 'slot-tr-2' },
  { x: 3, y: 3, id: 'slot-tr-3' },

  // Bottom-left lane (You)
  { x: -1, y: -1, id: 'slot-bl-1' },
  { x: -2, y: -2, id: 'slot-bl-2' },
  { x: -3, y: -3, id: 'slot-bl-3' },

  // Bottom-right lane (Glitch)
  { x: 1, y: -1, id: 'slot-br-1' },
  { x: 2, y: -2, id: 'slot-br-2' },
  { x: 3, y: -3, id: 'slot-br-3' },
  
  // Center Spawn
  { x: 0, y: 0, id: 'spawn', isSpawn: true },
];

const TILE_SIZE = 4; // rem

export function GameBoard({ players, onSelectCard, onSelectSlot, selectedCardId }: GameBoardProps) {
  const [player1, player2, player3, player4] = players;

  const handleEndTurn = () => {
    console.log("Turn ended");
    // Future game logic here
  };

  interface GameBoardProps {
    players: PlayerData[];
    onSelectCard: (cardId: string, playerId:string) => void;
    onSelectSlot: (slotId: string, playerId: string) => void;
    selectedCardId: string | null;
  }

  return (
    <div className="w-full h-full p-4">
        <div className="grid grid-cols-7 grid-rows-7 w-full h-full gap-2 relative">
            {/* Player Areas */}
            <div className="col-start-1 row-start-1 col-span-3 row-span-3">
                <PlayerArea player={player2} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="top-left" />
            </div>
            <div className="col-start-5 row-start-1 col-span-3 row-span-3">
                <PlayerArea player={player3} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="top-right" />
            </div>
            <div className="col-start-1 row-start-5 col-span-3 row-span-3">
                 <PlayerArea player={player1} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="bottom-left" />
            </div>
            <div className="col-start-5 row-start-5 col-span-3 row-span-3">
                 <PlayerArea player={player4} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="bottom-right" />
            </div>

            {/* Battlefield */}
            <div className="col-start-1 row-start-1 col-span-7 row-span-7 relative">
              {battlefieldSlots.map((slot) => {
                  const top = `calc(50% - ${slot.y * TILE_SIZE}rem)`;
                  const left = `calc(50% + ${slot.x * TILE_SIZE}rem)`;
                  const transform = `translate(-50%, -50%)`;

                  return (
                      <div
                          key={slot.id}
                          className="absolute"
                          style={{ top, left, transform }}
                      >
                          {slot.isSpawn ? (
                              <Diamond className="w-24 h-24 bg-primary/10 border-primary/50">
                                  Spawn
                              </Diamond>
                          ) : (
                              <Diamond />
                          )}
                      </div>
                  );
              })}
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
