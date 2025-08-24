import type { GameCardData } from "@/lib/types";
import { v4 as uuidv4 } from 'uuid';

export const whiteCards: GameCardData[] = [
  {
    "id": uuidv4(),
    "name": "Urana’s Protection",
    "cost": 4,
    "color": "White",
    "type": "Battle",
    "description": "Shield Urana for 2 HP, when it breaks, redirect 2 damage to target minion or titan.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Urana’s Phalanx",
    "cost": 5,
    "color": "White",
    "type": "Battle",
    "description": "Shield Urana and one other Cipher for 4 HP. If the shield survives until your next turn, Urana and the other friendly Cipher gain 2 HP and each player gains 2 empty EE.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "EMP",
    "cost": 10,
    "color": "White",
    "type": "Battle",
    "description": "Deal 10% veil integrity damage OR deal 7 damage to all monsters and titans. Grant 1 empty EE to all Synths.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Stress Test",
    "cost": 0,
    "color": "White",
    "type": "Battle",
    "description": "Activate the -X ability of a target Cipher without losing X HP.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "EMP MKII",
    "cost": 10,
    "color": "White",
    "type": "Battle",
    "description": "Deal 20% veil integrity damage OR deal X damage to all monsters and titans and grant X empty EE to all players.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Security Protocol",
    "cost": 10,
    "color": "White",
    "type": "Battle",
    "description": "Shield target Cipher and draw 2 survival cards.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Radiation Blast",
    "cost": 6,
    "color": "White",
    "type": "Battle",
    "description": "Deal 3 damage to all minions and titans and create 1 core power for each damage dealt.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Light of Clarity",
    "cost": 7,
    "color": "White",
    "type": "Battle",
    "description": "Activate the +1 ability of all active Ciphers, they are activated now.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Routine Maintenance",
    "cost": 5,
    "color": "White",
    "type": "Battle",
    "description": "Roll a d6, create that much core power for each active Cipher. Draw one survival card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Frequency Clarity",
    "cost": 8,
    "color": "White",
    "type": "Battle",
    "description": "Each Cipher active when this is played can use two abilities on their Synth’s next turn. Draw 1 survival card and one battle card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Planned Maintenance",
    "cost": 5,
    "color": "White",
    "type": "Battle",
    "description": "Increase core power by 10 for all friendly Synths (Up to 50).",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Patent Approval",
    "cost": 5,
    "color": "White",
    "type": "Battle",
    "description": "Gain 5 CP and gain 2 empty EE.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "White Infusion",
    "cost": 8,
    "color": "White",
    "type": "Infusion",
    "description": "Win: Reduce all core power loss by an additional 50% until your next turn.\nLoss: Double core power loss until your next turn.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "White Infusion",
    "cost": 14,
    "color": "White",
    "type": "Infusion",
    "description": "Win: Activate 2 target Cipher’s -X, they gain HP equal to their -X.\nLoss: 2 target Ciphers lose 3 HP.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "White Infusion",
    "cost": 7,
    "color": "White",
    "type": "Infusion",
    "description": "Win: All active Ciphers activate their + ability now.\nLoss: All Ciphers lose 5 HP.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "White Infusion",
    "cost": 18,
    "color": "White",
    "type": "Infusion",
    "description": "Win: Flip a coin, if it’s heads, activate target Cipher’s ultimate without losing HP.\nLoss: Reduce target Cipher’s HP by 10.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "White Infusion",
    "cost": 8,
    "color": "White",
    "type": "Infusion",
    "description": "Win: White damage dealt this turn has Cipher HP siphon.\nLoss: Psychic attack damage has veil % or titan HP siphon.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "White Infusion",
    "cost": 12,
    "color": "White",
    "type": "Infusion",
    "description": "Win: Grant all active Ciphers 8 HP.\nLoss: All active Ciphers lose 8 HP.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Orion, Starborn Phoenix",
    "cost": 0,
    "color": "White",
    "type": "Cipher",
    "description": "",
    "special_effects": ""
  }
];

// Adding dummy survival cards for testing
for (let i = 0; i < 5; i++) {
    whiteCards.push({
        id: uuidv4(),
        name: `Survival Protocol ${i + 1}`,
        cost: 2,
        color: "White",
        type: "Survival",
        description: `A generic survival card for ${"White"}.`,
        special_effects: ""
    });
}
