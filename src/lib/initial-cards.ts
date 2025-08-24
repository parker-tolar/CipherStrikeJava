import type { GameCardData } from './types';
import { greenCards } from './card-data/green-cards';
import { whiteCards } from './card-data/white-cards';
import { redCards } from './card-data/red-cards';
import { blueCards } from './card-data/blue-cards';
import { survivalCards } from './card-data/survival-cards';

export const ALL_CARDS: GameCardData[] = [
    ...greenCards,
    ...whiteCards,
    ...redCards,
    ...blueCards,
    ...survivalCards,
];
