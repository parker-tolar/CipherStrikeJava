'use client';

import { useState, useTransition } from 'react';
import type { CardData, CardCategory, CardType } from '@/lib/types';
import { GameCard } from '@/components/game/game-card';
import { Button } from '@/components/ui/button';
import { createNewCardAction } from '@/app/collection/actions';
import { useToast } from '@/hooks/use-toast';
import { WandSparkles } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const allFilters: (CardType | CardCategory)[] = ["Character", "Item", "Hacker", "Cyborg", "AI", "Drone", "Gear", "Software"];

export function CardCollection({ initialCards }: { initialCards: CardData[] }) {
  const [cards, setCards] = useState<CardData[]>(initialCards);
  const [filter, setFilter] = useState<string>('All');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleGenerateCard = () => {
    startTransition(async () => {
      try {
        const newCard = await createNewCardAction();
        setCards((prev) => [newCard, ...prev]);
        toast({
          title: 'New Card Generated!',
          description: `Say hello to ${newCard.name}.`,
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: (error as Error).message,
        });
      }
    });
  };

  const filteredCards =
    filter === 'All'
      ? cards
      : cards.filter((card) => card.type === filter || card.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Tabs value={filter} onValueChange={setFilter} className="w-full sm:w-auto">
          <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:grid-cols-none sm:inline-flex">
             <TabsTrigger value="All">All</TabsTrigger>
             <TabsTrigger value="Character">Characters</TabsTrigger>
             <TabsTrigger value="Item">Items</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <Button onClick={handleGenerateCard} disabled={isPending}>
          <WandSparkles className="mr-2 h-4 w-4" />
          {isPending ? 'Generating...' : 'Generate New Card'}
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {filteredCards.map((card) => (
          <GameCard key={card.id} card={card} isDraggable={false} />
        ))}
      </div>
    </div>
  );
}
