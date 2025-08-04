import type { PlayerState, GameState, MinionState, Quadrant, LaneType } from '@/lib/types';
import { PlayerArea } from './player-area';
import { cn } from '@/lib/utils';
import { GameStats } from './game-stats';
import { useIsMobile } from '@/hooks/use-mobile';
import { Minion } from './minion';

const Diamond = ({ className, children }: { className?: string, children?: React.ReactNode }) => (
    <div className={cn(
      'diamond bg-secondary/20 border border-cyan-700/50 flex items-center justify-center bg-cyan-400/10 hover:ring-2 hover:ring-cyan-500 transition-all w-16 h-16', 
      className
    )}>
        {children && <div className="text-muted-foreground font-headline text-xs">{children}</div>}
    </div>
);

// Define the paths for minions for each player quadrant, moving from outside in.
const spawnLanes: Record<`${Quadrant}-path-${LaneType}`, string[]> = {
    // Bottom-left lanes
    'bottom-left-path-M': ['spawn-bl-M', 'slot-bl-3', 'slot-bl-2', 'slot-bl-1', 'center'],
    'bottom-left-path-m': ['spawn-bl-m', 'slot-bl-3', 'slot-bl-2', 'slot-bl-1', 'center'],
    // Top-left lanes
    'top-left-path-M': ['spawn-tl-M', 'slot-tl-3', 'slot-tl-2', 'slot-tl-1', 'center'],
    'top-left-path-m': ['spawn-tl-m', 'slot-tl-3', 'slot-tl-2', 'slot-tl-1', 'center'],
    // Top-right lanes
    'top-right-path-M': ['spawn-tr-M', 'slot-tr-3', 'slot-tr-2', 'slot-tr-1', 'center'],
    'top-right-path-m': ['spawn-tr-m', 'slot-tr-3', 'slot-tr-2', 'slot-tr-1', 'center'],
    // Bottom-right lanes
    'bottom-right-path-M': ['spawn-br-M', 'slot-br-3', 'slot-br-2', 'slot-br-1', 'center'],
    'bottom-right-path-m': ['spawn-br-m', 'slot-br-3', 'slot-br-2', 'slot-br-1', 'center'],
};

const battlefieldSlots = [
  // Center
  { x: 0, y: 0, id: 'center' },
  
  // Bottom-left spawn and path
  { x: -5, y: -5, id: 'spawn-bl-M' }, { x: -4.5, y: -5.5, id: 'spawn-bl-m' },
  { x: -3, y: -3, id: 'slot-bl-3' }, { x: -2, y: -2, id: 'slot-bl-2' }, { x: -1, y: -1, id: 'slot-bl-1' },

  // Top-left spawn and path
  { x: -5, y: 5, id: 'spawn-tl-M' }, { x: -4.5, y: 5.5, id: 'spawn-tl-m' },
  { x: -3, y: 3, id: 'slot-tl-3' }, { x: -2, y: 2, id: 'slot-tl-2' }, { x: -1, y: 1, id: 'slot-tl-1' },

  // Top-right spawn and path
  { x: 5, y: 5, id: 'spawn-tr-M' }, { x: 4.5, y: 5.5, id: 'spawn-tr-m' },
  { x: 3, y: 3, id: 'slot-tr-3' }, { x: 2, y: 2, id: 'slot-tr-2' }, { x: 1, y: 1, id: 'slot-tr-1' },

  // Bottom-right spawn and path
  { x: 5, y: -5, id: 'spawn-br-M' }, { x: 4.5, y: -5.5, id: 'spawn-br-m' },
  { x: 3, y: -3, id: 'slot-br-3' }, { x: 2, y: -2, id: 'slot-br-2' }, { x: 1, y: -1, id: 'slot-br-1' },
];


const TILE_SIZE = 5; // rem - Increased for more spacing

interface GameBoardProps {
  players: PlayerState[];
  gameState: GameState;
  onSelectCard: (cardId: string, playerId:string) => void;
  onSelectSlot: (slotId: string) => void;
  onUseCipherAbility: (playerId: string) => void;
  onAscendCipher: (playerId: string) => void;
  onEndTurn: (playerId: string) => void;
  selectedCardId: string | null;
  selectedPlayerId: string | null;
}

export function GameBoard({ players, gameState, onSelectCard, onSelectSlot, onUseCipherAbility, onAscendCipher, onEndTurn, selectedCardId, selectedPlayerId }: GameBoardProps) {
  const [player1, player2, player3, player4] = players;
  const { minions } = gameState;
  const isMobile = useIsMobile();

  // Group minions by their current slot for efficient rendering
  const minionsBySlot = minions.reduce((acc, minion) => {
    const lane = spawnLanes[minion.pathId];
    if (lane && minion.positionIndex < lane.length) {
      const slotId = lane[minion.positionIndex];
      if (!acc[slotId]) {
        acc[slotId] = [];
      }
      acc[slotId].push(minion);
    }
    return acc;
  }, {} as Record<string, MinionState[]>);

  return (
    <div className="w-full h-full p-4 overflow-visible">
        <GameStats gameState={gameState} />
        <div 
          className="w-full h-full relative flex flex-col gap-4 sm:grid sm:grid-cols-5 sm:gap-2"
          style={{ gridTemplateRows: isMobile ? 'auto' : '300px 1fr 1fr 1fr 300px' }}
        >
            {/* Player Areas */}
            <div className="order-2 sm:col-start-1 sm:row-start-1 sm:col-span-2 sm:row-span-1 z-10">
                <PlayerArea player={player2} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} onEndTurn={onEndTurn} position="top-left" isCurrentPlayer={gameState.currentPlayerId === player2.id} />
            </div>
            <div className="order-3 sm:col-start-4 sm:row-start-1 sm:col-span-2 sm:row-span-1 z-10">
                <PlayerArea player={player3} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} onEndTurn={onEndTurn} position="top-right" isCurrentPlayer={gameState.currentPlayerId === player3.id}/>
            </div>
            <div className="order-1 sm:col-start-1 sm:row-start-5 sm:col-span-2 sm:row-span-1 z-10">
                 <PlayerArea player={player1} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} onEndTurn={onEndTurn} position="bottom-left" isCurrentPlayer={gameState.currentPlayerId === player1.id}/>
            </div>
            <div className="order-4 sm:col-start-4 sm:row-start-5 sm:col-span-2 sm:row-span-1 z-10">
                 <PlayerArea player={player4} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} onEndTurn={onEndTurn} position="bottom-right" isCurrentPlayer={gameState.currentPlayerId === player4.id}/>
            </div>

            {/* Battlefield */}
            <div className="hidden sm:flex col-start-1 row-start-1 col-span-5 row-span-5 relative items-center justify-center pointer-events-none">
              <div className="relative w-0 h-0">
                {battlefieldSlots.map((slot) => {
                    const top = `calc(50% + ${slot.y * TILE_SIZE}rem)`;
                    const left = `calc(50% + ${slot.x * TILE_SIZE}rem)`;
                    const transform = `translate(-50%, -50%)`;
                    const minionsInSlot = minionsBySlot[slot.id] || [];
                    const isSpawn = slot.id.startsWith('spawn-');

                    return (
                        <div
                            key={slot.id}
                            className="absolute"
                            style={{ top, left, transform }}
                        >
                             <div className={cn(
                                "relative flex items-center justify-center w-16 h-16",
                                isSpawn && "w-24 h-24"
                            )}>
                                {minionsInSlot.length > 0 && (
                                  <div className="absolute w-full h-full flex flex-row flex-wrap items-center justify-center gap-1 p-1 z-30">
                                    {minionsInSlot.map(minion => (
                                      <Minion key={minion.id} hp={minion.hp} maxHp={minion.maxHp} />
                                    ))}
                                  </div>
                                )}
                                <Diamond className={cn(isSpawn ? 'w-24 h-24 bg-primary/10 border-primary/50' : 'z-20', slot.id === 'center' ? 'z-10' : 'z-20')}>
                                     {slot.id === 'center' && <span className="absolute text-center z-20">Center</span>}
                                </Diamond>
                            </div>
                        </div>
                    );
                })}
              </div>
            </div>
        </div>
    </div>
  );
}
