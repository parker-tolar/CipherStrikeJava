import type { PlayerData } from '@/lib/types';
import { PlayerArea } from './player-area';
import { cn } from '@/lib/utils';

interface GameBoardProps {
  players: PlayerData[];
  onSelectCard: (cardId: string, playerId:string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  selectedCardId: string | null;
}

const Diamond = ({ className, children }: { className?: string, children?: React.ReactNode }) => (
    <div className={cn('diamond bg-secondary/20 border-2 border-dashed border-secondary/50 flex items-center justify-center', className)}>
        {children && <div className="text-muted-foreground font-headline text-xs">{children}</div>}
    </div>
);

export function GameBoard({ players, onSelectCard, onSelectSlot, selectedCardId }: GameBoardProps) {
  const playerPositions: ('bottom-left' | 'top-left' | 'top-right' | 'bottom-right')[] = [
    'bottom-left', // Main player
    'top-left',
    'top-right',
    'bottom-right',
  ];
  
  const gridPositionClasses = {
    'bottom-left': 'col-start-1 row-start-4 col-span-2 row-span-2',
    'top-left': 'col-start-1 row-start-1 col-span-2 row-span-2',
    'top-right': 'col-start-4 row-start-1 col-span-2 row-span-2',
    'bottom-right': 'col-start-4 row-start-4 col-span-2 row-span-2',
  };
  
  const playerAlignmentClasses = {
    'bottom-left': 'justify-start items-end',
    'top-left': 'justify-start items-start',
    'top-right': 'justify-end items-start',
    'bottom-right': 'justify-end items-end',
  }

  return (
     <div className="w-full h-full p-4">
        <div className="grid grid-cols-5 grid-rows-5 w-full h-full gap-2 relative">
            {/* Player Areas */}
            {players.map((player, index) => {
                const position = playerPositions[index];
                return (
                    <div 
                        key={player.id}
                        className={cn(
                          'flex z-10 p-2', 
                          gridPositionClasses[position],
                          playerAlignmentClasses[position]
                        )}
                    >
                        <PlayerArea 
                            player={player} 
                            onSelectCard={onSelectCard} 
                            onSelectSlot={onSelectSlot} 
                            selectedCardId={selectedCardId} 
                            position={position}
                        />
                    </div>
                )
            })}
            
            {/* Minion paths */}
            <div className="col-start-2 row-start-2 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            <div className="col-start-2 row-start-4 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            <div className="col-start-4 row-start-2 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            <div className="col-start-4 row-start-4 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            
            <div className="col-start-3 row-start-2 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            <div className="col-start-2 row-start-3 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            <div className="col-start-4 row-start-3 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            <div className="col-start-3 row-start-4 flex items-center justify-center"><Diamond className="w-12 h-12" /></div>
            
            {/* Center Spawn */}
            <div className="col-start-3 row-start-3 flex items-center justify-center">
                <Diamond className="w-24 h-24 bg-primary/10 border-primary/50">
                    Spawn
                </Diamond>
            </div>
        </div>
     </div>
  );
}
