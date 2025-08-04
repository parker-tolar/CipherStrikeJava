import type { PlayerState, GameState } from '@/lib/types';
import { PlayerArea } from './player-area';
import { cn } from '@/lib/utils';
import { GameStats } from './game-stats';

const Diamond = ({ className, children }: { className?: string, children?: React.ReactNode }) => (
    <div className={cn(
      'diamond bg-secondary/20 border border-cyan-700/50 flex items-center justify-center bg-cyan-400/10 hover:ring-2 hover:ring-cyan-500 transition-all w-16 h-16', 
      className
    )}>
        {children && <div className="text-muted-foreground font-headline text-xs">{children}</div>}
    </div>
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

const TILE_SIZE = 5; // rem - Increased for more spacing

interface GameBoardProps {
  players: PlayerState[];
  gameState: GameState;
  onSelectCard: (cardId: string, playerId:string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  onUseCipherAbility: (playerId: string) => void;
  onEndTurn: () => void;
  selectedCardId: string | null;
}

export function GameBoard({ players, gameState, onSelectCard, onSelectSlot, onUseCipherAbility, onEndTurn, selectedCardId }: GameBoardProps) {
  const [player1, player2, player3, player4] = players;

  return (
    <div className="w-full h-full p-4 overflow-visible">
        <GameStats gameState={gameState} />
        <div 
          className="grid grid-cols-5 w-full h-full gap-2 relative overflow-visible z-0"
          style={{ gridTemplateRows: '220px 1fr 1fr 1fr 220px' }}
        >
            {/* Player Areas */}
            <div className="col-start-1 row-start-1 col-span-2 row-span-1 z-10">
                <PlayerArea player={player2} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} onUseCipherAbility={onUseCipherAbility} onEndTurn={onEndTurn} position="top-left" isCurrentPlayer={gameState.currentPlayerId === player2.id} />
            </div>
            <div className="col-start-4 row-start-1 col-span-2 row-span-1 z-10">
                <PlayerArea player={player3} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} onUseCipherAbility={onUseCipherAbility} onEndTurn={onEndTurn} position="top-right" isCurrentPlayer={gameState.currentPlayerId === player3.id}/>
            </div>
            <div className="col-start-1 row-start-5 col-span-2 row-span-1 z-10">
                 <PlayerArea player={player1} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} onUseCipherAbility={onUseCipherAbility} onEndTurn={onEndTurn} position="bottom-left" isCurrentPlayer={gameState.currentPlayerId === player1.id}/>
            </div>
            <div className="col-start-4 row-start-5 col-span-2 row-span-1 z-10">
                 <PlayerArea player={player4} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} onUseCipherAbility={onUseCipherAbility} onEndTurn={onEndTurn} position="bottom-right" isCurrentPlayer={gameState.currentPlayerId === player4.id}/>
            </div>

            {/* Battlefield */}
            <div className="col-start-1 row-start-1 col-span-5 row-span-5 relative flex items-center justify-center pointer-events-none">
              <div className="relative w-0 h-0">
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
        </div>
    </div>
  );
}
