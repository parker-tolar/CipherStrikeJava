
import { z } from 'zod';
import type { GameLogger } from './game-logger';

export type CardColor = "Green" | "White" | "Red" | "Blue";
export type CardType = "Character" | "Item" | "Battle" | "Infusion" | "Cipher" | "Survival";
export type CardCategory = "Hacker" | "Cyborg" | "AI" | "Drone" | "Gear" | "Software";
export type TurnPhase = "PlayerTurn" | "TitanTurn" | "Transition";
export type Quadrant = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type LaneType = 'M' | 'm';
export type GameStatus = 'playing' | 'won' | 'lost';
export type LanguageMode = 'conventional' | 'lore';


export interface SessionSettings {
  sessionType: string;
  framework: string;
  languageMode: LanguageMode;
}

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
  turnCount: number;
  sessionSettings: SessionSettings;
  gameStatus: GameStatus;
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

export const GenerateTitanChallengeInputSchema = z.object({
  d20Roll: z.number().describe('The result of a d20 roll, used to scale the threat level.'),
  gameState: z.any().describe('The current game state, including titan, minions, and players.')
});
export type GenerateTitanChallengeInput = z.infer<typeof GenerateTitanChallengeInputSchema>;

export const IBSF_PromptSchema = z.object({
  phase: z.enum(['check-in','emotional-wave','insight','solution','commitment']),
  framework: z.enum(['CBT','DBT','SFBT','MI', 'ACT']),
  question: z.string().min(20).max(300),
  difficulty: z.enum(['low','medium','high']),
  engagementType: z.enum(['reflective','experiential','behavioral', 'relational', 'mindfulness', 'strengths-based', 'collaborative']),
  optionalNotes: z.string().optional(),
  languageMode: z.enum(['conventional', 'lore']).optional(),
});
export type IBSF_Prompt = z.infer<typeof IBSF_PromptSchema>;

export const TitanTurnPayloadSchema = z.object({
    prompt: IBSF_PromptSchema.describe("A single, deterministic therapeutic prompt for the current turn.")
});
export type TitanTurnPayload = z.infer<typeof TitanTurnPayloadSchema>;
