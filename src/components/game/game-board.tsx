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

export function GameBoard({ players, onSelectCard, onSelectSlot, selectedCardId }: GameBoardProps) {
  const getGridArea = (index: number) => {
    const areas = ['player-one', 'player-two', 'player-three', 'player-four'];
    return areas[index];
  };

  return (
    <div
      className="h-full w-full grid gap-4"
      style={{
        gridTemplateAreas: `
          'player-two   .   player-three'
          '.         center  .'
          'player-one   .   player-four'
        `,
        gridTemplateRows: '1fr auto 1fr',
        gridTemplateColumns: '1fr auto 1fr',
      }}
    >
      {players.map((player, index) => (
        <div key={player.id} style={{ gridArea: getGridArea(index) }}>
          <PlayerArea
            player={player}
            onSelectCard={onSelectCard}
            onSelectSlot={onSelectSlot}
            selectedCardId={selectedCardId}
            position={getGridArea(index) as any}
          />
        </div>
      ))}
      <div
        style={{ gridArea: 'center' }}
        className="flex flex-col items-center justify-center gap-4"
      >
        <div className="w-48 h-48 bg-primary/10 border-2 border-dashed border-primary/50 diamond flex items-center justify-center">
            <p className="text-primary font-headline text-lg -rotate-45">Spawn</p>
        </div>
        <div className="flex gap-2">
            <div className="w-16 h-16 bg-secondary/20 border-2 border-dashed border-secondary/50 diamond" />
            <div className="w-16 h-16 bg-secondary/20 border-2 border-dashed border-secondary/50 diamond" />
        </div>
        <Button className="font-headline absolute">
          <Swords className="mr-2 h-4 w-4" />
          End Turn
        </Button>
      </div>
    </div>
  );
}
