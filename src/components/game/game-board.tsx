import type { PlayerData } from '@/lib/types';
import { PlayerArea } from './player-area';

interface GameBoardProps {
  players: PlayerData[];
  onSelectCard: (cardId: string, playerId:string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  selectedCardId: string | null;
}

const playerPositions: ('top-left' | 'top-right' | 'bottom-left' | 'bottom-right')[] = [
    'top-left',
    'top-right',
    'bottom-left',
    'bottom-right',
];

const Diamond = ({ className, children }: { className?: string, children?: React.ReactNode }) => (
    <div className={`diamond bg-secondary/20 border-2 border-dashed border-secondary/50 flex items-center justify-center ${className}`}>
        {children && <div className="transform -rotate-45 text-muted-foreground font-headline text-sm">{children}</div>}
    </div>
);

export function GameBoard({ players, onSelectCard, onSelectSlot, selectedCardId }: GameBoardProps) {
    const gridStyles = {
        'top-left': { gridColumn: '1 / 3', gridRow: '1 / 3', justifyContent: 'start', alignItems: 'start' },
        'top-right': { gridColumn: '4 / 6', gridRow: '1 / 3', justifyContent: 'end', alignItems: 'start' },
        'bottom-left': { gridColumn: '1 / 3', gridRow: '4 / 6', justifyContent: 'start', alignItems: 'end' },
        'bottom-right': { gridColumn: '4 / 6', gridRow: '4 / 6', justifyContent: 'end', alignItems: 'end' },
    };

  return (
     <div className="w-full h-full grid grid-cols-5 grid-rows-5 gap-2 p-4">
        {/* Player Areas */}
        {players.map((player, index) => {
            const position = playerPositions[index];
            return (
                <div 
                    key={player.id}
                    className="flex"
                    style={gridStyles[position]}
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
        <div className="col-start-3 row-start-2 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
        <div className="col-start-2 row-start-3 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
        <div className="col-start-4 row-start-3 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
        <div className="col-start-3 row-start-4 flex items-center justify-center"><Diamond className="w-16 h-16" /></div>
        
        {/* Center Spawn */}
        <div className="col-start-3 row-start-3 flex items-center justify-center">
            <Diamond className="w-24 h-24 bg-primary/10 border-primary/50">
                Spawn
            </Diamond>
        </div>
     </div>
  );
}
