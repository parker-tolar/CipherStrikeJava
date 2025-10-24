
'use client';

import type { PlayerState, GameState, MinionState } from '@/lib/types';
import { PlayerArea } from './player-area';
import { cn } from '@/lib/utils';
import { GameStats } from './game-stats';
import { useIsMobile } from '@/hooks/use-mobile';
import { Minion } from './minion';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState, useEffect, useMemo } from 'react';
import { groupBy } from 'lodash';
import type { TargetingState } from '@/app/game/page';

const Diamond = ({ className, children, isSelectable, onClick }: { className?: string, children?: React.ReactNode, isSelectable?: boolean, onClick?: () => void }) => (
    <div
      onClick={onClick}
      className={cn(
      'diamond bg-secondary/20 border border-cyan-700/50 flex items-center justify-center bg-cyan-400/10 transition-all w-16 h-16',
      isSelectable && 'cursor-pointer border-solid bg-primary/10 scale-105 shadow-[0_0_15px_rgba(125,249,255,0.5)] hover:bg-primary/20 animate-pulse',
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


const TILE_SIZE = 5; // rem

interface GameBoardProps {
  players: PlayerState[];
  gameState: GameState;
  onSelectCard: (cardId: string, playerId:string) => void;
  onSelectSlot: (slotId: string) => void;
  onUseCipherAbility: (args: { playerId: string; isAscended: boolean; abilityIndex: number; targetId?: string }) => void;
  onAscendCipher: (playerId: string) => void;
  onEndTurn: () => void;
  targetingState: TargetingState | null;
  targetableMinions: string[];
  targetablePlayers: string[];
  onSelectTarget: (targetId: string) => void;
  onInitiateTargeting: (playerId: string, isAscended: boolean, abilityIndex: number) => void;
}

const getSlotIdForMinion = (minion: MinionState): string | null => {
    const lane = spawnLanes[minion.pathId];
    if (!lane || minion.positionIndex < 0 || minion.positionIndex >= lane.length) return null;
    return lane[minion.positionIndex];
}

export function GameBoard({
  players,
  gameState,
  onSelectCard,
  onSelectSlot,
  onUseCipherAbility,
  onAscendCipher,
  onEndTurn,
  targetingState,
  targetableMinions,
  targetablePlayers,
  onSelectTarget,
  onInitiateTargeting
}: GameBoardProps) {
  const [player1, player2, player3, player4] = players;
  const { minions } = gameState;
  const isMobile = useIsMobile();
  const [minionOffsets, setMinionOffsets] = useState<Record<string, {x: number, y: number}>>({});

  const isPlayerTurn = gameState.currentPhase === 'PlayerTurn';
  const cardIsSelectedForSlot = targetingState?.type === 'card_slot';

  // Client-side effect to generate random positions for popover minions to avoid hydration errors
  useEffect(() => {
    const newOffsets: Record<string, { x: number; y: number }> = {};
    const existingIds = Object.keys(minionOffsets);

    minions.forEach((minion) => {
        if (!existingIds.includes(minion.id)) {
            // New minion, give it a random offset
             newOffsets[minion.id] = {
                x: (Math.random() - 0.5) * 15,
                y: (Math.random() - 0.5) * 15,
            };
        } else {
            // Existing minion, keep its offset
            newOffsets[minion.id] = minionOffsets[minion.id];
        }
    });

    setMinionOffsets(newOffsets);
    // This effect should only run when the minions array's members change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minions.map(m => m.id).join(',')]);


  // Group minions by their slot on the board.
  // useMemo will prevent re-calculating this on every render.
  const minionsOnBoard = useMemo(() => {
    return minions.filter(minion => getSlotIdForMinion(minion) !== null);
  }, [minions]);
  
  const minionsBySlot = useMemo(() => {
    return groupBy(minionsOnBoard, getSlotIdForMinion);
  }, [minionsOnBoard]);

  return (
    <div className="w-full h-full p-4 relative">
        <GameStats gameState={gameState} />
        <div
          className="w-full h-full relative flex flex-col gap-4 sm:grid sm:grid-cols-5 sm:gap-2"
          style={{ gridTemplateRows: isMobile ? 'auto' : '300px 1fr 1fr 1fr 300px' }}
        >
            {/* Player Areas */}
            <div className="order-2 sm:col-start-1 sm:row-start-1 sm:col-span-2 sm:row-span-1 z-10">
                <PlayerArea player={player2} onSelectCard={onSelectCard} selectedCardId={targetingState?.type.startsWith('card') ? targetingState.cardId : null} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="top-left" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} isTargetable={targetablePlayers.includes(player2.id)} onSelectTarget={() => onSelectTarget(player2.id)} />
            </div>
            <div className="order-3 sm:col-start-4 sm:row-start-1 sm:col-span-2 sm:row-span-1 z-10">
                <PlayerArea player={player3} onSelectCard={onSelectCard} selectedCardId={targetingState?.type.startsWith('card') ? targetingState.cardId : null} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="top-right" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} isTargetable={targetablePlayers.includes(player3.id)} onSelectTarget={() => onSelectTarget(player3.id)} />
            </div>
            <div className="order-1 sm:col-start-1 sm:row-start-5 sm:col-span-2 sm:row-span-1 z-10">
                 <PlayerArea player={player1} onSelectCard={onSelectCard} selectedCardId={targetingState?.type.startsWith('card') ? targetingState.cardId : null} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="bottom-left" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} isTargetable={targetablePlayers.includes(player1.id)} onSelectTarget={() => onSelectTarget(player1.id)} />
            </div>
            <div className="order-4 sm:col-start-4 sm:row-start-5 sm:col-span-2 sm:row-span-1 z-10">
                 <PlayerArea player={player4} onSelectCard={onSelectCard} selectedCardId={targetingState?.type.startsWith('card') ? targetingState.cardId : null} onUseCipherAbility={onUseCipherAbility} onAscendCipher={onAscendCipher} position="bottom-right" isPlayerTurn={isPlayerTurn} onInitiateTargeting={onInitiateTargeting} isTargetable={targetablePlayers.includes(player4.id)} onSelectTarget={() => onSelectTarget(player4.id)} />
            </div>

            {/* Battlefield */}
            <div className="hidden sm:flex col-start-1 row-start-1 col-span-5 row-span-5 absolute inset-0 items-center justify-center">
              <div className="relative w-0 h-0">
                  {/* Layer 1: Decorative Grid (Interactive when card is selected) */}
                  <div className="absolute inset-0 pointer-events-none z-10">
                      {battlefieldSlots.map((slot) => {
                          const top = `calc(50% + ${slot.y * TILE_SIZE}rem)`;
                          const left = `calc(50% + ${slot.x * TILE_SIZE}rem)`;
                          const transform = `translate(-50%, -50%)`;
                          return (
                              <div key={slot.id} className="absolute pointer-events-auto" style={{ top, left, transform }}>
                                  <Diamond 
                                      isSelectable={cardIsSelectedForSlot}
                                      onClick={cardIsSelectedForSlot ? () => onSelectSlot(slot.id) : undefined}
                                  />
                              </div>
                          );
                      })}
                  </div>

                  {/* Layer 2: Interactive Elements (Minions and Core) */}
                  <div className="absolute inset-0 pointer-events-auto z-20">
                      {/* Titan Core */}
                      <div
                          style={{
                              position: 'absolute',
                              top: '50%',
                              left: '50%',
                              transform: 'translate(-50%, -50%)',
                          }}
                          onClick={() => targetingState && gameState.veilTargetable && onSelectTarget('titan-core')}
                          className={cn(
                              'w-16 h-16 flex items-center justify-center',
                              targetingState && gameState.veilTargetable ? 'cursor-pointer' : 'pointer-events-none'
                          )}
                      >
                          <ShieldAlert className={cn(
                              "w-8 h-8 transition-all",
                              gameState.veilTargetable ? "text-destructive animate-pulse" : "text-muted-foreground/30"
                          )} />
                      </div>

                      {/* Minions */}
                      {Object.entries(minionsBySlot).map(([slotId, minionsInSlot]) => {
                          const slot = battlefieldSlots.find(s => s.id === slotId);
                          if (!slot) return null;

                          const isTargeting = targetingState?.type === 'cipher' || targetingState?.type === 'card_minion';
                          const top = `calc(50% + ${slot.y * TILE_SIZE}rem)`;
                          const left = `calc(50% + ${slot.x * TILE_SIZE}rem)`;
                          const transform = `translate(-50%, -50%)`;

                          return (
                              <div
                                  key={slotId}
                                  className="absolute"
                                  style={{ top, left, transform }}
                              >
                                  {minionsInSlot.length === 1 ? (
                                      <Minion
                                          hp={minionsInSlot[0].hp}
                                          maxHp={minionsInSlot[0].maxHp}
                                          isTargetable={isTargeting && targetableMinions.includes(minionsInSlot[0].id)}
                                          onClick={() => isTargeting && onSelectTarget(minionsInSlot[0].id)}
                                      />
                                  ) : (
                                      <Popover>
                                          <PopoverTrigger asChild>
                                              <div className="relative w-16 h-16 flex items-center justify-center cursor-pointer">
                                                  {minionsInSlot.map(minion => {
                                                      const offset = minionOffsets[minion.id] || { x: 0, y: 0 };
                                                      return (
                                                          <div key={minion.id} className="absolute pointer-events-none" style={{ transform: `translate(${offset.x}px, ${offset.y}px)`}}>
                                                              <Minion hp={minion.hp} maxHp={minion.maxHp} />
                                                          </div>
                                                      )
                                                  })}
                                              </div>
                                          </PopoverTrigger>
                                          <PopoverContent className="w-auto p-2">
                                              <div className="flex items-center justify-center gap-4">
                                                  {minionsInSlot.map(minion => (
                                                      <Minion
                                                          key={minion.id}
                                                          hp={minion.hp}
                                                          maxHp={minion.maxHp}
                                                          isTargetable={isTargeting && targetableMinions.includes(minion.id)}
                                                          onClick={() => isTargeting && onSelectTarget(minion.id)}
                                                          className="scale-150"
                                                      />
                                                  ))}
                                              </div>
                                          </PopoverContent>
                                      </Popover>
                                  )}
                              </div>
                          );
                      })}
                  </div>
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

    

    