import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { GameCardData } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Zap } from 'lucide-react';

interface GameCardProps {
  card: GameCardData;
  isPlayable: boolean;
  onSelect?: () => void;
  isSelected?: boolean;
  isFaceDown?: boolean;
  className?: string;
  isDraggable?: boolean; // For future use
}

export function GameCard({ card, isPlayable, onSelect, isSelected = false, isFaceDown = false, className }: GameCardProps) {
  
  const categoryColor = 
    card.type === 'Battle' ? 'bg-red-900/80' : 
    card.type === 'Survival' ? 'bg-blue-900/80' : 
    card.type === 'Infusion' ? 'bg-purple-900/80' : 
    'bg-secondary';

  if (isFaceDown) {
    return (
        <div className="w-[100px] aspect-[3/4] bg-card border-2 border-primary/50 rounded-lg flex items-center justify-center perspective">
            <div className="w-full h-full relative preserve-3d">
                <div className="absolute w-full h-full backface-hidden flex items-center justify-center rounded-lg bg-secondary border-2 border-primary">
                     <Zap className="w-8 h-8 text-primary animate-pulse" />
                </div>
            </div>
        </div>
    );
  }

  return (
    <Card
      onClick={onSelect}
      className={cn(
        'w-[100px] aspect-[3/4] flex flex-col relative overflow-hidden transition-all duration-300 border-2 border-primary/20',
        'shadow-[0_0_2px_hsl(var(--primary)/0.5),_0_0_5px_hsl(var(--primary)/0.5),_0_0_10px_hsl(var(--primary)/0.3)]',
        isPlayable && 'cursor-pointer hover:scale-105 hover:shadow-[0_0_5px_hsl(var(--primary)),_0_0_15px_hsl(var(--primary)),_0_0_25px_hsl(var(--primary)/0.8)]',
        !isPlayable && 'opacity-60 saturate-50 cursor-not-allowed',
        isSelected && 'ring-2 ring-primary shadow-[0_0_10px_hsl(var(--primary)),_0_0_20px_hsl(var(--primary))] scale-105',
        className
      )}
    >
      <CardHeader className="p-1 pb-0">
        <Image 
          src={card.imageUrl || 'https://placehold.co/300x400.png'} 
          alt={card.name} 
          width={100} 
          height={70} 
          data-ai-hint={card.aiHint || 'cyberpunk concept'}
          className="rounded-sm object-cover h-[50px] w-full" 
        />
        <CardTitle className="text-[10px] font-headline pt-1 leading-tight truncate">{card.name}</CardTitle>
      </CardHeader>
      <CardContent className="p-1 text-[9px] text-muted-foreground flex-1 overflow-hidden">
        <p className="leading-snug text-[9px]">{card.description}</p>
      </CardContent>
      <CardFooter className="p-1 mt-auto bg-black/30 flex justify-between items-center">
        <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5 text-yellow-400 font-bold text-[10px]">
                <Zap size={10}/>
                <span>{card.cost}</span>
            </div>
        </div>
         <Badge variant="outline" className={cn("border-none text-[9px] px-1 py-0", categoryColor)}>
          {card.type}
        </Badge>
      </CardFooter>
    </Card>
  );
}
