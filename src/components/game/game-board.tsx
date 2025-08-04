
'use client';

import type { PlayerState, GameState, MinionState, Quadrant, LaneType } from '@/lib/types';
import { PlayerArea } from './player-area';
import { cn } from '@/lib/utils';
import { GameStats } from './game-stats';
import { useIsMobile } from '@/hooks/use-mobile';
import { Minion } from './minion';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { groupBy } from 'lodash';
import { useState, useEffect } from 'react';

const Diamond = ({ className, children }: { className?: string, children?: React.ReactNode }) => (
    <div className={cn(
      'diamond bg-secondary/20 border border-cyan-700/50 flex items-center justify-center bg-cyan-400/10 hover:ring-2 hover:ring-cyan-500 transition-all w-16 h-16', 
      className
    )}>
        {children && <div className="text-muted-foreground font-headline text-xs">{children}</div>}
    </div>
);

const spawnLanes: Record<string, string[]> = {
    'bottom-left-path-M': ['slot-bl-1', 'slot-bl-2', 'slot-bl-3'],
    'bottom-left-path-m': ['slot-bl-1', 'slot-bl-2', 'slot-bl-3'],
    'top-left-path-M': ['slot-tl-1', 'slot-tl-2', 'slot-tl-3'],
    'top-left-path-m': ['slot-tl-1', 'slot-tl-2', 'slot-tl-3'],
    'top-right-path-M': ['slot-tr-1', 'slot-tr-2', 'slot-tr-3'],
    'top-right-path-m': ['slot-tr-1', 'slot-tr-2', 'slot-tr-3'],
    'bottom-right-path-M': ['slot-br-1', 'slot-br-2', 'slot-br-3'],
    'bottom-right-path-m': ['slot-br-1', 'slot-br-2', 'slot-br-3'],
};

const battlefieldSlots = [
  { x: 0, y: 0, id: 'center' },
  { x: -1, y: 1, id: 'slot-bl-1' }, { x: -2, y: 2, id: 'slot-bl-2' }, { x: -3, y: 3, id: 'slot-bl-3' },
  { x: -1, y: -1, id: 'slot-tl-1' }, { x: -2, y: -2, id: 'slot-tl-2' }, { x: -3, y: -3, id: 'slot-tl-3' },
  { x: 1, y: -1, id: 'slot-tr-1' }, { x: 2, y: -2, id: 'slot-tr-2' }, { x: 3, y: -3, id: 'slot-tr-3' },
  { x: 1, y: 1, id: 'slot-br-1' }, { x: 2, y: 2, id: 'slot-br-2' }, { x: 3, y: 3, id: 'slot-br-3' },
];


const TILE_SIZE = 5; // rem - Increased for more spacing

interface GameBoardProps {
  players: PlayerState[];
  gameState: GameState;
  onSelectCard: (cardId: string, playerId:string) => void;
  onSelectSlot: (slotId: string) => void;
  onUseCipherAbility: (args: { playerId: string; isAscended: boolean; abilityIndex: number; targetId?: string }) => void;
  onAscendCipher: (playerId: string) => void;
  onEndTurn: () => void;
  selectedCardId: string | null;
  selectedPlayerId: string | null;
  isTargeting: boolean;
  targetableMinions: string[];
  onSelectTarget: (targetId: string) => void;
  onInitiateTargeting: (playerId: string, isAscended: boolean, abilityIndex: number) => void;
}

export function GameBoard({ 
  players, 
  gameState, 
  onSelectCard, 
  onSelectSlot, 
  onUseCipherAbility, 
  onAscendCipher, 
  onEndTurn, 
  selectedCardId, 
  selectedPlayerId,
  isTargeting,
  targetableMinions,
  onSelectTarget,
  onInitiateTargeting
}: GameBoardProps) {
  const [player1, player2, player3, player4] = players;
  const { minions } = gameState;
  const isMobile = useIsMobile();
  const [minionPositions, setMinionPositions] = useState<Record<string, {x: number, y: number}>>({});
  
  const isPlayerTurn = gameState.currentPhase === 'PlayerTurn';

  const getSlotIdForMinion = (minion: MinionState): string | null => {
      const lane = spawnLanes[minion.pathId];
      if (!lane || minion.positionIndex >= lane.length) return null;
      return lane[minion.positionIndex];
  }

  useEffect(() => {
    const newPositions: Record<string, {x: number, y: number}> = {};
    const existingIds = Object.keys(minionPositions);
    const currentIds = minions.map(m => m.id);
    
    // Only generate positions for new minions
    minions.forEach(minion => {
        if (!existingIds.includes(minion.id)) {
            newPositions[minion.id] = {
                x: (Math.random() - 0.5) * 15, // Increased stagger range
                y: (Math.random() - 0.5) * 15,
            };
        } else {
            newPositions[minion.id] = minionPositions[minion.id];
        }
    });

    // Clean up positions for minions that no longer exist
    const finalPositions: Record<string, {x: number, y: number}> = {};
    currentIds.forEach(id => {
        if(newPositions[id]) {
            finalPositions[id] = newPositions[id];
        }
    });

    setMinionPositions(finalPositions);
  }, [minions.length]); 

  const minionsBySlot = groupBy(minions.filter(m => getSlotIdForMinion(m) !== null), getSlotIdForMinion);

  return (
    <div className="w-full h-full p-4 overflow-visible">
        <GameStats gameState={gameState} />
        <div 
          className="w-full h-full relative flex flex-col gap-4 sm:grid sm:grid-cols-5 sm:gap-2"
          style={{ gridTemplateRows: isMobile ? 'auto' : '300px 1fr 1fr 1fr 300px' }}
        >
            {/* Player Areas */}
            <div className="order-2 sm:col-start-1 sm:row-start-1 sm:col-span-2 sm:row-span-1 z-10">
                <PlayerArea player={player2} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="top-left" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} />
            </div>
            <div className="order-3 sm:col-start-4 sm:row-start-1 sm:col-span-2 sm:row-span-1 z-10">
                <PlayerArea player={player3} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="top-right" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} />
            </div>
            <div className="order-1 sm:col-start-1 sm:row-start-5 sm:col-span-2 sm:row-span-1 z-10">
                 <PlayerArea player={player1} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="bottom-left" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} />
            </div>
            <div className="order-4 sm:col-start-4 sm:row-start-5 sm:col-span-2 sm:row-span-1 z-10">
                 <PlayerArea player={player4} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} selectedPlayerId={selectedPlayerId} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="bottom-right" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} />
            </div>

            {/* Battlefield */}
            <div className="hidden sm:flex col-start-1 row-start-1 col-span-5 row-span-5 relative items-center justify-center pointer-events-none">
              <div className="relative w-0 h-0">
                {/* Render the board diamonds */}
                {battlefieldSlots.map((slot) => {
                    const top = `calc(50% + ${slot.y * TILE_SIZE}rem)`;
                    const left = `calc(50% + ${slot.x * TILE_SIZE}rem)`;
                    const transform = `translate(-50%, -50%)`;
                    
                    const isCenter = slot.id === 'center';
                    const minionsInSlot = minionsBySlot[slot.id] || [];

                    const renderMinionPopover = (minionsToRender: MinionState[]) => {
                        return (
                             <Popover>
                                <PopoverTrigger asChild>
                                    <div className="absolute inset-0 flex items-center justify-center w-full h-full pointer-events-auto cursor-pointer">
                                        {minionsToRender.map(minion => {
                                            const position = minionPositions[minion.id] || { x: 0, y: 0 };
                                            return (
                                                 <div key={minion.id} className="absolute" style={{ transform: `translate(${position.x}px, ${position.y}px)`}}>
                                                    <Minion hp={minion.hp} maxHp={minion.maxHp} />
                                                 </div>
                                            )
                                        })}
                                    </div>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-2">
                                    <div className="flex items-center justify-center gap-4">
                                        {minionsToRender.map(minion => {
                                             const isTargetable = isTargeting && targetableMinions.includes(minion.id);
                                             return (
                                                <div key={minion.id}>
                                                    <Minion 
                                                        hp={minion.hp} 
                                                        maxHp={minion.maxHp}
                                                        isTargetable={isTargetable}
                                                        onClick={() => isTargetable && onSelectTarget(minion.id)}
                                                        className="scale-150"
                                                    />
                                                </div>
                                            )
                                        })}
                                    </div>
                                </PopoverContent>
                            </Popover>
                        )
                    }

                    const renderSingleMinion = (minion: MinionState) => {
                        const position = minionPositions[minion.id] || { x: 0, y: 0 };
                        const isTargetable = isTargeting && targetableMinions.includes(minion.id);

                        return (
                            <div style={{ transform: `translate(${position.x}px, ${position.y}px)`}}>
                                 <Minion 
                                    hp={minion.hp} 
                                    maxHp={minion.maxHp}
                                    isTargetable={isTargetable}
                                    onClick={() => isTargetable && onSelectTarget(minion.id)}
                                />
                            </div>
                        );
                    }

                    return (
                        <div
                            key={slot.id}
                            className="absolute pointer-events-auto"
                            style={{ top, left, transform }}
                        >
                            <Diamond>
                                {isCenter && (
                                    <div 
                                    onClick={() => isTargeting && gameState.veilTargetable && onSelectTarget('titan-core')}
                                    className={cn(
                                        "absolute inset-0 flex items-center justify-center z-30",
                                        isTargeting && gameState.veilTargetable ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                                    )}
                                    >
                                    <ShieldAlert className={cn(
                                        "w-8 h-8 transition-all",
                                        gameState.veilTargetable ? "text-destructive animate-pulse" : "text-muted-foreground/30"
                                    )} />
                                    </div>
                                )}
                                {minionsInSlot.length === 1 && renderSingleMinion(minionsInSlot[0])}
                                {minionsInSlot.length > 1 && renderMinionPopover(minionsInSlot)}
                            </Diamond>
                        </div>
                    );
                })}
              </div>
            </div>

             {/* End Turn Button */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30">
                <Button 
                    onClick={onEndTurn} 
                    disabled={!isPlayerTurn}
                    className="font-headline tracking-wider text-lg px-8 py-6"
                >
                    End Turn
                </Button>
            </div>
        </div>
    </div>
  );
}
