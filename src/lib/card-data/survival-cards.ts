import type { GameCardData } from "@/lib/types";
import { v4 as uuidv4 } from 'uuid';

export const survivalCards: GameCardData[] = [
  {
    "id": uuidv4(),
    "name": "Spatial Collapse",
    "cost": 10,
    "color": "White", // Neutral color
    "type": "Survival",
    "description": "Move all minions back 3 spaces",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Power Surge",
    "cost": 5,
    "color": "White",
    "type": "Survival",
    "description": "Gain 5 core power",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Energy Cell Mitosis",
    "cost": 5,
    "color": "White",
    "type": "Survival",
    "description": "Gain 2 empty EE cells",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Battle Plan",
    "cost": 6, // Assigning an average cost for "?"
    "color": "White",
    "type": "Survival",
    "description": "Draw 2 battle/infusion cards",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Nanite Injection",
    "cost": 5,
    "color": "White",
    "type": "Survival",
    "description": "Grant a Cipher 2 HP",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Grid Overload",
    "cost": 10,
    "color": "White",
    "type": "Survival",
    "description": "Grant 2 empty EE cells to all players",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Recursive Loop",
    "cost": 3,
    "color": "White",
    "type": "Survival",
    "description": "Draw 2 Survival Cards",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Health Doubler",
    "cost": 18,
    "color": "White",
    "type": "Survival",
    "description": "Double target Cipher’s current HP",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Focused Blast",
    "cost": 12,
    "color": "White",
    "type": "Survival",
    "description": "Deal 10 damage to a minion or titan",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Faustian Bargain",
    "cost": 0,
    "color": "White",
    "type": "Survival",
    "description": "Gain 10 temporary, charged EE cells until end of turn. At the start of your next turn, pay 8 EE. If you don’t, lose 75 CP.",
    "special_effects": "Delayed cost"
  },
  {
    "id": uuidv4(),
    "name": "Total Recall",
    "cost": 12,
    "color": "White",
    "type": "Survival",
    "description": "All Synths return their survival cards to the survival deck. Shuffle the deck. All Synths then draw 5 survival cards and 1 battle card.",
    "special_effects": "Deck manipulation"
  }
];
