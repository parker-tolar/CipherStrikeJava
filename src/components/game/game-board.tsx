import { CardSlot } from './card-slot';
import type { CardData } from '@/lib/types';

interface GameBoardProps {
  playerSlots: { [key: string]: CardData | null };
  enemySlots: { [key: string]: CardData | null };
  onDropCard: (cardId: string, slotId: string) => void;
}

export function GameBoard({ playerSlots, enemySlots, onDropCard }: GameBoardProps) {
  return (
    <div className="h-full w-full flex flex-col gap-8">
      {/* Enemy Area */}
      <div>
        <h2 className="text-center font-headline text-2xl text-destructive mb-4">ENEMY FIELD</h2>
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(enemySlots).map(([id, card]) => (
            <CardSlot key={id} id={id} card={card} onDrop={onDropCard} isEnemySlot />
          ))}
        </div>
      </div>

      {/* Player Area */}
      <div>
        <h2 className="text-center font-headline text-2xl text-primary mb-4">PLAYER FIELD</h2>
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(playerSlots).map(([id, card]) => (
            <CardSlot key={id} id={id} card={card} onDrop={onDropCard} />
          ))}
        </div>
      </div>
    </div>
  );
}
