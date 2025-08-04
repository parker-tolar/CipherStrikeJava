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

export interface CipherFace {
  name: string;
  hp: string;
  color: CardColor;
  type: "Cipher";
  description: string;
  special_effects: string;
}

export interface CipherCardData {
  id: string;
  front: CipherFace;
  back: CipherFace;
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
    cipher: CipherCardData;
}
