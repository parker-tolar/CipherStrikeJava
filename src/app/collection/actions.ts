'use server';

import { generateCardName } from '@/ai/flows/generate-card-name';
import { generateCardDescription } from '@/ai/flows/generate-card-description';
import type { CardData, CardType, CardCategory } from '@/lib/types';

export async function createNewCardAction(): Promise<CardData> {
  try {
    const { cardName } = await generateCardName();

    const cardType: CardType = Math.random() > 0.3 ? 'Character' : 'Item';
    
    const categories: Record<CardType, CardCategory[]> = {
        Character: ["Hacker", "Cyborg", "AI", "Drone"],
        Item: ["Gear", "Software"]
    };
    
    const randomCategory = (cats: CardCategory[]) => cats[Math.floor(Math.random() * cats.length)];

    const attributes = {
      attack: Math.floor(Math.random() * 8) + 1,
      defense: Math.floor(Math.random() * 8) + 1,
      rarity: ['Common', 'Rare', 'Epic'][Math.floor(Math.random() * 3)],
    };

    const { description } = await generateCardDescription({
      cardType: cardType.toLowerCase() as 'character' | 'item',
      name: cardName,
      attributes: attributes,
    });

    const newCard: CardData = {
      id: crypto.randomUUID(),
      name: cardName,
      type: cardType,
      category: randomCategory(categories[cardType]),
      description: description,
      attack: attributes.attack,
      defense: attributes.defense,
      imageUrl: 'https://placehold.co/300x400.png',
      aiHint: "cyberpunk concept"
    };

    return newCard;
  } catch (error) {
    console.error("Failed to generate new card:", error);
    throw new Error("Could not create a new card. Please try again.");
  }
}
