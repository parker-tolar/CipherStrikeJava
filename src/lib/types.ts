export type CardColor = "Green" | "White" | "Red" | "Blue";
export type CardType = "Battle" | "Infusion" | "Cipher" | "Survival";

export interface GameCardData {
  id: string;
  name: string;
  cost: string;
  color: CardColor;
  type: CardType;
  description: string;
  special_effects: string;
  imageUrl?: string;
  aiHint?: string;
}

export interface PlayerData {
    id: string;
    name: string;
    isHuman: boolean;
    health: number;
    bonusHealth?: number;
    energy: number;
    corePower: number;
    status: string;
    hand: GameCardData[];
    color: string;
    passive?: {
        name: string;
        effect: string;
    };
}
