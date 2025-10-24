
import type { PlayerState } from '@/lib/types';
import { PlayerHand } from './player-hand';
import { User, Heart, Zap, Sparkles, ChevronsUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Button } from '../ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { Separator } from '../ui/separator';

interface PlayerAreaProps {
  player: PlayerState;
  onSelectCard: (cardId: string, playerId: string) => void;
  onUseCipherAbility: (args: { playerId: string; isAscended: boolean; abilityIndex: number; targetId?: string }) => void;
  onAscendCipher: (playerId: string) => void;
  selectedCardId: string | null;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  isPlayerTurn: boolean;
  onInitiateTargeting: (playerId: string, isAscended: boolean, abilityIndex: number) => void;
  isTargetable?: boolean;
  onSelectTarget?: () => void;
}

export function PlayerArea({ 
  player, 
  onSelectCard, 
  selectedCardId,
  onUseCipherAbility, 
  onAscendCipher, 
  position, 
  isPlayerTurn,
  onInitiateTargeting,
  isTargetable = false,
  onSelectTarget
 }: PlayerAreaProps) {
  const isTop = position.includes('top');
  const isMobile = useIsMobile();
  const cipher = player.cipherAscended ? player.cipher.back : player.cipher.front;
  
  const layoutAlignment = position.includes('left') ? 'items-start' : 'items-end';
  const cipherAndStatsOrder = position.includes('left') ? 'flex-row' : 'flex-row-reverse';

  const healthColor = player.cipherHP < 3
    ? 'text-red-500'
    : player.cipherHP < 5
    ? 'text-yellow-300'
    : 'text-green-400';

  const canTakeAction = player.isHuman && isPlayerTurn;
  const canUseAbility = canTakeAction && !player.cipherAbilityUsed;
  const canAscend = canTakeAction && !player.cipherAscended && player.currentEE >= 10;

  const PlayerInfo = ({ onInitiateTargeting }: { onInitiateTargeting: (playerId: string, isAscended: boolean, abilityIndex: number) => void }) => {
    const handleAbilityClick = (abilityIndex: number, abilityText: string) => {
      const requiresTarget = abilityText.toLowerCase().includes('target') || abilityText.toLowerCase().includes('a minion');
      
      if (requiresTarget) {
        onInitiateTargeting(player.id, player.cipherAscended, abilityIndex);
      } else {
        onUseCipherAbility({ playerId: player.id, isAscended: player.cipherAscended, abilityIndex });
      }
    };
    
    return (
      <div className={cn("flex gap-4 items-center", cipherAndStatsOrder)}>
        <Popover>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <div
                    onClick={isTargetable ? onSelectTarget : undefined}
                    data-color={player.color}
                    className={cn(
                    "w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 flex items-center justify-center shrink-0 transition-transform",
                    isTargetable 
                      ? "cursor-pointer scale-110 ring-4 ring-primary animate-pulse" 
                      : "hover:scale-110",
                    "data-[color=green]:bg-green-800/50 data-[color=green]:border-green-400",
                    "data-[color=red]:bg-red-800/50 data-[color=red]:border-red-400",
                    "data-[color=blue]:bg-blue-800/50 data-[color=blue]:border-blue-400",
                    "data-[color=yellow]:bg-yellow-700/50 data-[color=yellow]:border-yellow-400",
                    player.cipherAscended && !isTargetable && "ring-4 ring-primary animate-pulse"
                  )}>
                    <User className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                  </div>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent side={isTop ? 'bottom' : 'top'} data-color={player.color} className="z-50 max-w-xs md:max-w-sm">
                 <div className="flex flex-col gap-1 text-center">
                  <p className="font-bold text-base">{player.name}</p>
                   <p className="text-xs">{player.cipherAscended ? "ASCENDED" : "Ready"}</p>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <PopoverContent side={isTop ? 'bottom' : 'top'} className="w-80 z-50 max-w-xs md:max-w-sm">
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none text-primary">{cipher.name}</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {cipher.description}
                </p>
              </div>
               <Separator />
               <div className="flex flex-col gap-2">
                  <h5 className="text-sm font-medium">Abilities</h5>
                  {cipher.description.split('\n').map((ability, index) => (
                      <Button
                          key={index}
                          size="sm"
                          variant="outline"
                          className="text-xs h-auto py-1 justify-start whitespace-normal"
                          disabled={!canUseAbility}
                          onClick={() => handleAbilityClick(index, ability)}
                      >
                         <Sparkles className="mr-2 h-3 w-3 shrink-0" /> <span>{ability}</span>
                      </Button>
                  ))}
               </div>
            </div>
          </PopoverContent>
        </Popover>
        <div className="flex flex-col gap-y-1">
          <span className="font-bold text-primary truncate text-sm sm:text-base">{player.name}</span>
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
        </div>
      </div>
    )
  };

  const HandAndSlots = () => (
      <div className={cn("flex h-auto sm:h-[150px] gap-2 w-full", isMobile ? 'flex-col' : (position.includes('left') ? 'flex-row' : 'flex-row-reverse'))}>
        <div className="overflow-x-auto w-full max-w-[90vw] sm:max-w-[300px] h-auto sm:h-[140px]">
          <PlayerHand
            hand={player.hand}
            isHuman={player.isHuman}
            onSelectCard={(cardId) => onSelectCard(cardId, player.id)}
            selectedCardId={selectedCardId}
            playerColor={player.color}
            currentEE={player.currentEE}
            canTakeAction={canTakeAction}
          />
        </div>
      </div>
    );

  const Actions = () => {
    if (!player.isHuman) return null;
    
    const handleAbilityClick = (abilityIndex: number, abilityText: string) => {
        const requiresTarget = abilityText.toLowerCase().includes('target') || abilityText.toLowerCase().includes('a minion');
        if (requiresTarget) {
          onInitiateTargeting(player.id, player.cipherAscended, abilityIndex);
        } else {
          onUseCipherAbility({ playerId: player.id, isAscended: player.cipherAscended, abilityIndex });
        }
    };


    return (
      <div className={cn("flex gap-2", isMobile ? 'flex-row w-full' : 'flex-col')}>
         <Button 
            size="sm" 
            className="font-headline px-2 w-full text-xs h-7"
            disabled={!canUseAbility}
            onClick={() => handleAbilityClick(0, cipher.description.split('\n')[0])}
            variant={canUseAbility ? 'secondary' : 'outline'}
          >
            <Sparkles className="mr-1 h-3 w-3" />
            {player.cipherAbilityUsed ? 'Ability Used' : 'Use Ability'}
        </Button>
        <Button 
            size="sm" 
            className="font-headline px-2 w-full text-xs h-7"
            disabled={!canAscend}
            onClick={() => onAscendCipher(player.id)}
            variant={canAscend ? 'secondary' : 'outline'}
          >
            <ChevronsUp className="mr-1 h-3 w-3" />
            {player.cipherAscended ? 'Ascended' : 'Ascend (10)'}
        </Button>
      </div>
    )
  }
  
  const orderedLayout = isMobile || isTop ? (
      <>
          <PlayerInfo onInitiateTargeting={onInitiateTargeting} />
          <HandAndSlots />
          <Actions />
      </>
  ) : (
      <>
          <HandAndSlots />
          <PlayerInfo onInitiateTargeting={onInitiateTargeting} />
          <Actions />
      </>
  )

  return (
    <div className={cn(
      "flex flex-col w-full h-full p-2 gap-2 transition-all duration-500 min-h-[280px] sm:min-h-0", 
      layoutAlignment, 
      !canTakeAction && !player.isHuman && "opacity-50 saturate-50",
      'opacity-100'
    )}>
      {orderedLayout}
    </div>
  );
}
    

    

