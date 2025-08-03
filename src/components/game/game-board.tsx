import { PlayerArea } from './player-area';
import type { PlayerData, CardData } from '@/lib/types';
import { Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GameBoardProps {
  players: PlayerData[];
  onSelectCard: (cardId: string, playerId: string) => void;
  onSelectSlot: (slotId: string, playerId: string) => void;
  selectedCardId: string | null;
}

const Diamond = ({ className }: { className?: string }) => (
    <div className={`diamond bg-secondary/20 border-2 border-dashed border-secondary/50 ${className}`} />
);

export function GameBoard({ players, onSelectCard, onSelectSlot, selectedCardId }: GameBoardProps) {
  const getPlayer = (position: number) => players[position];

  return (
    <div
      className="h-full w-full grid gap-2"
      style={{
        gridTemplateAreas: `
          'player-two . p2-path . player-three'
          '. center-path-t . center-path-t .'
          'p1-path center-path-l center center-path-r p3-path'
          '. center-path-b . center-path-b .'
          'player-one . p0-path . player-four'
        `,
        gridTemplateRows: '1fr auto 1fr auto 1fr',
        gridTemplateColumns: '1fr auto 1fr auto 1fr',
      }}
    >
      {/* Player Areas */}
      <div style={{ gridArea: 'player-one' }}>
        <PlayerArea player={getPlayer(0)} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="bottom-left" />
      </div>
      <div style={{ gridArea: 'player-two' }}>
        <PlayerArea player={getPlayer(1)} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="top-left" />
      </div>
      <div style={{ gridArea: 'player-three' }}>
        <PlayerArea player={getPlayer(2)} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="top-right" />
      </div>
      <div style={{ gridArea: 'player-four' }}>
        <PlayerArea player={getPlayer(3)} onSelectCard={onSelectCard} onSelectSlot={onSelectSlot} selectedCardId={selectedCardId} position="bottom-right" />
      </div>

      {/* Center Spawn */}
      <div style={{ gridArea: 'center' }} className="flex items-center justify-center">
        <div className="w-32 h-32 bg-primary/10 border-2 border-dashed border-primary/50 diamond flex items-center justify-center">
            <p className="text-primary font-headline text-lg -rotate-45">Spawn</p>
        </div>
      </div>

      {/* Minion Paths */}
      <div style={{ gridArea: 'p0-path' }} className="flex items-center justify-center flex-col gap-2">
        <Diamond className="w-12 h-12" />
        <Diamond className="w-12 h-12" />
      </div>
      <div style={{ gridArea: 'p1-path' }} className="flex items-center justify-center flex-row gap-2">
        <Diamond className="w-12 h-12" />
        <Diamond className="w-12 h-12" />
      </div>
       <div style={{ gridArea: 'p2-path' }} className="flex items-center justify-center flex-col gap-2">
        <Diamond className="w-12 h-12" />
        <Diamond className="w-12 h-12" />
      </div>
      <div style={{ gridArea: 'p3-path' }} className="flex items-center justify-center flex-row gap-2">
        <Diamond className="w-12 h-12" />
        <Diamond className="w-12 h-12" />
      </div>
       <div style={{ gridArea: 'center-path-t' }} className="flex items-center justify-center">
        <Diamond className="w-12 h-12" />
      </div>
       <div style={{ gridArea: 'center-path-b' }} className="flex items-center justify-center">
        <Diamond className="w-12 h-12" />
      </div>
        <div style={{ gridArea: 'center-path-l' }} className="flex items-center justify-center">
        <Diamond className="w-12 h-12" />
      </div>
       <div style={{ gridArea: 'center-path-r' }} className="flex items-center justify-center">
        <Diamond className="w-12 h-12" />
      </div>
    </div>
  );
}
