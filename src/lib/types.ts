export type CardColor = "Green" | "White" | "Red" | "Blue";
export type CardType = "Character" | "Item" | "Battle" | "Infusion" | "Cipher" | "Survival";
export type CardCategory = "Hacker" | "Cyborg" | "AI" | "Drone" | "Gear" | "Software";
export type TurnPhase = "PlayerTurn" | "TitanTurn" | "Transition";
export type Quadrant = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type LaneType = 'M' | 'm';


export interface CardData {
  id: string;
  name: string;
  type: CardType;
  category: CardCategory;
  description: string;
  attack: number;
  defense: number;
  cost?: number;
  imageUrl?: string;
  aiHint?: string;
}
export interface GameCardData {
  id: string;
  name: string;
  cost: number;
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

export interface PlayerState {
  id: string;
  name: string;
  isHuman: boolean;
  cipherHP: number;
  bonusHealth?: number;
  currentEE: number;
  eeMax: number;
  corePower: number;
  status: string;
  hand: GameCardData[];
  deck: GameCardData[];
  color: string;
  cipher: CipherCardData;
  cipherAscended: boolean;
  cipherAbilityUsed: boolean;
}

export interface MinionState {
    id: string;
    hp: number;
    maxHp: number;
    pathId: string; // e.g. "bottom-left-path-M"
    quadrant: Quadrant;
    positionIndex: number;
    paralyzed?: boolean;
}

export interface GameState {
  players: PlayerState[];
  titanHP: number;
  veilIntegrity: number;
  corePower: number;
  veilTargetable: boolean;
  currentPhase: TurnPhase;
  currentPlayerId: string;
  minions: MinionState[];
  d20Roll: number;
}
