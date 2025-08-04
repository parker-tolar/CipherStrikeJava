export type CardType = "Character" | "Item";
export type CardCategory = "Hacker" | "Cyborg" | "AI" | "Drone" | "Gear" | "Software";

export interface CardData {
  id: string;
  name: string;
  type: CardType;
  category: CardCategory;
  description: string;
  attack: number;
  defense: number;
  imageUrl: string;
  aiHint?: string;
}

export interface PlayerData {
    id: string;
    name: string;
    isHuman: boolean;
    health: number;
    energy: number;
    corePower: number;
    status: string;
    hand: CardData[];
    slots: { [key: string]: CardData | null };
    color: string;
}
