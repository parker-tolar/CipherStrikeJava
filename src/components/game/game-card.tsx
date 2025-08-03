import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { CardData } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Swords, Shield, Zap } from 'lucide-react';

interface GameCardProps {
  card: CardData;
  isPlayable: boolean;
  onSelect?: () => void;
  isSelected?: boolean;
  isFaceDown?: boolean;
  className?: string;
}

export function GameCard({ card, isPlayable, onSelect, isSelected = false, isFaceDown = false, className }: GameCardProps) {
  
  const categoryColor = 
    card.type === 'Character' ? 'bg-accent/80' : 'bg-secondary';

  if (isFaceDown) {
    return (
        <div className="w-[150px] aspect-[3/4] bg-card border-2 border-primary/50 rounded-lg flex items-center justify-center perspective">
            <div className="w-full h-full relative preserve-3d">
                <div className="absolute w-full h-full backface-hidden flex items-center justify-center rounded-lg bg-secondary border-2 border-primary">
                     <Zap className="w-10 h-10 text-primary animate-pulse" />
                </div>
            </div>
        </div>
    );
  }

  return (
    <Card
      onClick={onSelect}
      className={cn(
        'w-[150px] aspect-[3/4] flex flex-col relative overflow-hidden transition-all duration-300 border-2 border-primary/20',
        'shadow-[0_0_2px_hsl(var(--primary)/0.5),_0_0_5px_hsl(var(--primary)/0.5),_0_0_10px_hsl(var(--primary)/0.3)]',
        isPlayable && 'cursor-pointer hover:scale-105 hover:shadow-[0_0_5px_hsl(var(--primary)),_0_0_15px_hsl(var(--primary)),_0_0_25px_hsl(var(--primary)/0.8)]',
        isSelected && 'ring-4 ring-primary shadow-[0_0_15px_hsl(var(--primary)),_0_0_30px_hsl(var(--primary))] scale-105',
        className
      )}
    >
      <CardHeader className="p-2 pb-0">
        <Image 
          src={card.imageUrl} 
          alt={card.name} 
          width={150} 
          height={100} 
          data-ai-hint={card.aiHint}
          className="rounded-sm object-cover h-[70px] w-full" 
        />
        <CardTitle className="text-sm font-headline pt-1 leading-tight truncate">{card.name}</CardTitle>
      </CardHeader>
      <CardContent className="p-2 text-xs text-muted-foreground flex-1 overflow-hidden">
        <p className="leading-snug text-[10px]">{card.description}</p>
      </CardContent>
      <CardFooter className="p-2 mt-auto bg-black/30 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-red-400 font-bold text-sm">
                <Swords size={14}/>
                <span>{card.attack}</span>
            </div>
            <div className="flex items-center gap-1 text-blue-400 font-bold text-sm">
                <Shield size={14}/>
                <span>{card.defense}</span>
            </div>
        </div>
         <Badge variant="outline" className={cn("border-none text-xs px-1.5 py-0.5", categoryColor)}>
          {card.type}
        </Badge>
      </CardFooter>
    </Card>
  );
}
