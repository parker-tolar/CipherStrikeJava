
'use client';

import { cn } from '@/lib/utils';
import { Heart } from 'lucide-react';

interface MinionProps {
    hp: number;
    maxHp: number;
}

export function Minion({ hp, maxHp }: MinionProps) {
    const hpPercentage = (hp / maxHp) * 100;

    return (
        <div className={cn(
            'diamond relative w-10 h-10 bg-destructive/20 border border-destructive/50 flex flex-col items-center justify-center group'
        )}>
            <div className="absolute top-0 w-full h-0.5 bg-black/20 rounded-full">
                <div 
                    className="h-0.5 bg-red-500 rounded-full transition-all"
                    style={{ width: `${hpPercentage}%`}}
                />
            </div>
            
            <svg viewBox="0 0 100 100" className="w-6 h-6 fill-current text-destructive/80 group-hover:text-destructive transition-colors">
                <path d="M50,10 L90,50 L50,90 L10,50 Z M50,25 C55,25 60,30 60,35 C60,40 55,45 50,45 C45,45 40,40 40,35 C40,30 45,25 50,25 Z M30,60 L70,60 L70,70 L30,70 Z" />
            </svg>
            <div className="flex items-center gap-0.5 text-[10px] font-bold text-white">
                <Heart className="w-2 h-2 text-red-400" />
                {hp}
            </div>
        </div>
    );
}
