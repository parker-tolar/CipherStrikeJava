
'use client';

import { cn } from '@/lib/utils';
import { Heart } from 'lucide-react';

interface MinionProps {
    hp: number;
    maxHp: number;
    isTargetable?: boolean;
    onClick?: () => void;
    className?: string;
}

export function Minion({ hp, maxHp, isTargetable = false, onClick, className }: MinionProps) {
    const hpPercentage = (hp / maxHp) * 100;
    const isLarge = maxHp >= 12;

    const handleInteraction = (e: React.MouseEvent) => {
        if (onClick) {
            e.stopPropagation(); // Prevents the popover from closing immediately
            onClick();
        }
    }

    return (
        <div
            onClick={handleInteraction}
            className={cn(
            'diamond relative bg-destructive/20 border border-destructive/50 flex flex-col items-center justify-center group',
            isLarge ? 'w-10 h-10' : 'w-8 h-8',
            isTargetable && 'cursor-pointer ring-2 ring-primary ring-offset-2 ring-offset-background animate-pulse',
            onClick && 'pointer-events-auto',
            className,
        )}>
            <div className="absolute top-0 w-full h-0.5 bg-black/20 rounded-full">
                <div
                    className="h-0.5 bg-red-500 rounded-full transition-all"
                    style={{ width: `${hpPercentage}%`}}
                />
            </div>

            <svg viewBox="0 0 100 100" className={cn(
                "fill-current text-destructive/80 group-hover:text-destructive transition-colors",
                isLarge ? 'w-6 h-6' : 'w-5 h-5'
            )}>
                <path d="M50,10 L90,50 L50,90 L10,50 Z M50,25 C55,25 60,30 60,35 C60,40 55,45 50,45 C45,45 40,40 40,35 C40,30 45,25 50,25 Z M30,60 L70,60 L70,70 L30,70 Z" />
            </svg>
            <div className="flex items-center gap-0.5 text-[10px] font-bold text-white">
                <Heart className="w-2 h-2 text-red-400" />
                {hp}
            </div>
        </div>
    );
}
