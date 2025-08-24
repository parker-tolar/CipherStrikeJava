import type { GameCardData } from "@/lib/types";
import { v4 as uuidv4 } from 'uuid';

export const redCards: GameCardData[] = [
  {
    "id": uuidv4(),
    "name": "Warp Zone",
    "cost": 6,
    "color": "Red",
    "type": "Battle",
    "description": "Return target minion to the Negativity Nexus. Draw 2 survival cards, discard one.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Political Disagreement",
    "cost": 5,
    "color": "Red",
    "type": "Battle",
    "description": "Deal 1 damage to all active Ciphers, lose 10 core power. Then deal 4 damage to all minions and draw a battle card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Plasma Bindings",
    "cost": 4,
    "color": "Red",
    "type": "Battle",
    "description": "Deal 1 damage to all minions, stun them until your next turn. Draw a battle card and discard a battle card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Welding Accident",
    "cost": 5,
    "color": "Red",
    "type": "Battle",
    "description": "Roll a d6, deal that amount of damage to 3 minions. Lose 10 core power.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Alloy Smelting",
    "cost": 5,
    "color": "Red",
    "type": "Battle",
    "description": "All active Ciphers gain 2 HP. All Cipher HP gained this way reduces core power by the same amount. Draw a survival card and discard a survival card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Geothermic Static",
    "cost": 8,
    "color": "Red",
    "type": "Battle",
    "description": "Deal 3 damage to all minions and draw one battle card for each minion destroyed this way.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Fusion Augmentation",
    "cost": 10,
    "color": "Red",
    "type": "Battle",
    "description": "All active Ciphers gain 3 HP. Lose 5 core power. Draw a survival card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Meteor Shower",
    "cost": 10,
    "color": "Red",
    "type": "Battle",
    "description": "Deal X damage to all minions and titans. Draw a battle card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Exhaust Burst",
    "cost": 5,
    "color": "Red",
    "type": "Battle",
    "description": "Deal 5% veil integrity damage OR 3 damage to all minions. Draw 2 survival cards and discard a survival card",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Red Infusion",
    "cost": 10,
    "color": "Red",
    "type": "Infusion",
    "description": "Win: All Ciphers gain 5 HP and all Synths play the top survival card at no cost.\nLoss: 5 damage to all Ciphers, lose 10 core power.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Red Infusion",
    "cost": 12,
    "color": "Red",
    "type": "Infusion",
    "description": "Win: Resurrect a defeated Cipher with 10 HP.\nLoss: 5 damage to all active Ciphers.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Red Infusion",
    "cost": 9,
    "color": "Red",
    "type": "Infusion",
    "description": "Win: Deal 12 minion OR titan damage.\nLoss: Lose 10 core power, titan gains 10 HP.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Red Infusion",
    "cost": 12,
    "color": "Red",
    "type": "Infusion",
    "description": "Win: Deal 3 damage to all minions and titans. Draw 2 survival cards and 1 battle card.\nLoss: All Synths discard their survival cards.",
    "special_effects": "Infusion, win/loss effect"
  }
];

// Adding dummy survival cards for testing
for (let i = 0; i < 5; i++) {
    redCards.push({
        id: uuidv4(),
        name: `Survival Protocol ${i + 1}`,
        cost: 2,
        color: "Red",
        type: "Survival",
        description: `A generic survival card for ${"Red"}.`,
        special_effects: ""
    });
}
