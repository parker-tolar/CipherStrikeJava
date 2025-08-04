import type { PlayerState } from '@/lib/types';
import { PlayerHand } from './player-hand';
import { User, Heart, Zap, Swords, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Button } from '../ui/button';

interface PlayerAreaProps {
  player: PlayerState;
  onSelectCard: (cardId: string, playerId: string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  onUseCipherAbility: (playerId: string) => void;
  selectedCardId: string | null;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  isCurrentPlayer: boolean;
}

export function PlayerArea({ player, onSelectCard, onSelectSlot, selectedCardId, onUseCipherAbility, position, isCurrentPlayer }: PlayerAreaProps) {
  const isTop = position.includes('top');
  
  const layoutAlignment = position.includes('left') ? 'items-start' : 'items-end';
  const cipherAndStatsOrder = position.includes('left') ? 'flex-row' : 'flex-row-reverse';

  const healthColor = player.cipherHP < 10
    ? 'text-red-500'
    : player.cipherHP < 20
    ? 'text-yellow-300'
    : 'text-green-400';

  const canUseAbility = player.isHuman && isCurrentPlayer && !player.cipherAbilityUsed;

  const PlayerInfo = () => (
    <div className={cn("flex gap-4 items-center", cipherAndStatsOrder)}>
      <Popover>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <div
                  data-color={player.color}
                  className={cn(
                  "w-16 h-16 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer hover:scale-110 transition-transform",
                  "data-[color=green]:bg-green-800/50 data-[color=green]:border-green-400",
                  "data-[color=red]:bg-red-800/50 data-[color=red]:border-red-400",
                  "data-[color=blue]:bg-blue-800/50 data-[color=blue]:border-blue-400",
                  "data-[color=yellow]:bg-yellow-700/50 data-[color=yellow]:border-yellow-400",
                  isCurrentPlayer && "ring-4 ring-primary animate-pulse"
                )}>
                  <User className="w-8 h-8 text-primary" />
                </div>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent side={isTop ? 'bottom' : 'top'} data-color={player.color} className="z-50 max-w-xs">
               <div className="flex flex-col gap-1 text-center">
                <p className="font-bold text-base">{player.name}</p>
                <p className="text-xs">{isCurrentPlayer ? "CURRENT TURN" : "Waiting..."}</p>
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <PopoverContent side={isTop ? 'bottom' : 'top'} className="w-80 z-50 max-w-xs">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none text-primary">{player.cipher.front.name}</h4>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {player.cipher.front.description}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center p-2 rounded-md bg-secondary">
                  <div className="flex items-baseline">
                    <span className={cn("font-bold text-lg", healthColor)}>{player.cipherHP}</span>
                    {player.bonusHealth && player.bonusHealth > 0 && (
                      <span className="text-xs text-green-500 font-bold animate-pulse ml-1">
                        +{player.bonusHealth}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">HP</span>
                </div>
                <div className="flex flex-col items-center p-2 rounded-md bg-secondary">
                    <span className="font-bold text-lg text-yellow-500">{player.currentEE}/{player.eeMax}</span>
                    <span className="text-xs text-muted-foreground">EE</span>
                </div>
                <div className="flex flex-col items-center p-2 rounded-md bg-secondary">
                    <span className="font-bold text-lg text-purple-400">{player.corePower}</span>
                    <span className="text-xs text-muted-foreground">CP</span>
                </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <div className="flex flex-col gap-y-1">
        <span className="font-bold text-primary truncate">{player.name}</span>
        <div className="flex items-center gap-2 text-xs">
          <Heart className={cn("w-3 h-3", healthColor)} />
          <div className="flex items-center gap-1">
            <span className={cn("font-bold", healthColor)}>{player.cipherHP}</span>
            {player.bonusHealth && player.bonusHealth > 0 && (
              <span className="text-green-400 text-xs animate-pulse font-semibold">
                +{player.bonusHealth}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Zap className="w-3 h-3 text-yellow-500" />
          <span className="font-bold">{player.currentEE}/{player.eeMax}</span>
        </div>
         <Button 
            size="sm" 
            className="font-headline px-2 w-full text-xs h-7"
            disabled={!canUseAbility}
            onClick={() => onUseCipherAbility(player.id)}
            variant={canUseAbility ? 'secondary' : 'outline'}
          >
            <Sparkles className="mr-1 h-3 w-3" />
            {player.cipherAbilityUsed ? 'Ability Used' : 'Use Ability'}
        </Button>
      </div>
    </div>
  );

  const HandAndSlots = () => (
      <div className={cn("flex h-[150px] gap-2", position.includes('left') ? 'flex-row' : 'flex-row-reverse')}>
        <div className="overflow-x-auto max-w-[300px] h-[140px]">
          <PlayerHand
            hand={player.hand}
            isHuman={player.isHuman}
            onSelectCard={(cardId) => onSelectCard(cardId, player.id)}
            selectedCardId={selectedCardId}
            playerColor={player.color}
            currentEE={player.currentEE}
            isCurrentPlayer={isCurrentPlayer}
          />
        </div>
      </div>
    );
  
    const orderedLayout = isTop ? (
        <>
            <PlayerInfo />
            <HandAndSlots />
        </>
    ) : (
        <>
            <HandAndSlots />
            <PlayerInfo />
        </>
    )

  return (
    <div className={cn("flex flex-col w-full h-full gap-2 transition-all duration-500", layoutAlignment, isCurrentPlayer ? 'opacity-100' : 'opacity-60')}>
      {orderedLayout}
    </div>
  );
}
