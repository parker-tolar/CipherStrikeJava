
import { z } from 'zod';
import type { GameLogger } from './game-logger';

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
  battleDeck: GameCardData[];
  survivalDeck: GameCardData[];
  color: string;
  cipher: CipherCardData;
  cipherAscended: boolean;
  cipherAbilityUsed: boolean;
  needsToPeek?: {
    deckType: 'battleDeck' | 'survivalDeck';
    count: number;
    drawAmount: number;
  };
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

export interface CardAbilityContext {
  card: GameCardData;
  playerId: string;
  gameState: GameState;
  targetId?: string;
  isNestedCall?: boolean;
  logger: GameLogger;
}

export interface CipherAbilityContext {
  playerId: string;
  isAscended: boolean;
  abilityIndex: number;
  gameState: GameState;
  targetId?: string;
  recursionCount?: number;
  ignoreCost?: boolean;
}


// Zod Schemas for Titan Challenge Flow
export const GenerateTitanChallengeInputSchema = z.object({
  d20Roll: z.number().describe('The result of a d20 roll, used to scale the threat level.'),
});
export type GenerateTitanChallengeInput = z.infer<typeof GenerateTitanChallengeInputSchema>;

export const GenerateTitanChallengeOutputSchema = z.object({
    threat: z.string().describe("A menacing, short (1-2 sentences) threat from the Titan, incorporating the d20 roll as a measure of its power."),
    challengeType: z.enum(['multiple_choice', 'short_answer']).describe("The type of challenge to present to the players."),
    question: z.string().describe("A cryptic, lore-based question for the players."),
    options: z.array(z.string()).optional().describe("An array of 4 strings for a multiple-choice question. The first option should be the correct one."),
});
export type GenerateTitanChallengeOutput = z.infer<typeof GenerateTitanChallengeOutputSchema>;
