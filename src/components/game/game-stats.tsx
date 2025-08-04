import type { GameState } from '@/lib/types';
import { Shield, Heart, Zap, ShieldCheck } from 'lucide-react';

interface GameStatsProps {
  gameState: GameState;
}

const StatDisplay = ({ icon: Icon, label, value, colorClass }: { icon: React.ElementType, label: string, value: string | number, colorClass?: string }) => (
    <div className="flex items-center gap-2 text-sm text-foreground/80">
        <Icon className={`w-4 h-4 ${colorClass || 'text-primary'}`} />
        <span className="font-headline">{label}:</span>
        <span className="font-bold text-lg text-foreground">{value}</span>
    </div>
);

export function GameStats({ gameState }: GameStatsProps) {
  return (
    <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-background/50 border border-border backdrop-blur-sm rounded-lg p-2 px-4 flex items-center gap-6 z-20">
      <StatDisplay 
        icon={Heart} 
        label="Titan HP" 
        value={gameState.titanHP}
        colorClass="text-red-500"
       />
      <StatDisplay 
        icon={ShieldCheck} 
        label="Veil" 
        value={`${gameState.veilIntegrity}%`}
        colorClass="text-cyan-400"
      />
      <StatDisplay 
        icon={Zap} 
        label="Core Power" 
        value={gameState.corePower}
        colorClass="text-purple-400"
      />
    </div>
  );
}
