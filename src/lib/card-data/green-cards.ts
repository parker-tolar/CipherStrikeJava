import type { GameCardData } from "@/lib/types";
import { v4 as uuidv4 } from 'uuid';

export const greenCards: GameCardData[] = [
  {
    "id": uuidv4(),
    "name": "Genesis Flow",
    "cost": 8,
    "color": "Green",
    "type": "Battle",
    "description": "Cast the top 3 battle deck spells without paying their cost, gain 1 empty EE for every damage dealt. Any infusion cards cast this way trigger a knowledge check.",
    "special_effects": "Triggers knowledge check on infusion cards cast this way"
  },
  {
    "id": uuidv4(),
    "name": "Non-renewable Energy",
    "cost": 6,
    "color": "Green",
    "type": "Battle",
    "description": "Destroy two of your EE cells, deal 6 damage to a minion or titan.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Rejuvinate",
    "cost": 4,
    "color": "Green",
    "type": "Battle",
    "description": "Gain 2 charged EE permanently.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Flourish",
    "cost": 3,
    "color": "Green",
    "type": "Battle",
    "description": "Grant 1 empty EE for all Synths. +1 HP for Wesnik, Greenhouse Sentry",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Thorn Snare",
    "cost": 3,
    "color": "Green",
    "type": "Battle",
    "description": "Roots a minion until your next turn.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Cipher Surge",
    "cost": 6,
    "color": "Green",
    "type": "Battle",
    "description": "Target player activates their Cipher’s + ability. Grant each player with an active Cipher 1 empty EE",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Verdant Decontamination",
    "cost": 4,
    "color": "Green",
    "type": "Battle",
    "description": "Gain 1 empty EE, deal 2 damage to all minions.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Verdant Fury",
    "cost": 5,
    "color": "Green",
    "type": "Battle",
    "description": "Deal 5 damage to a minion, gain 5 core power.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Power Cell Research",
    "cost": 3,
    "color": "Green",
    "type": "Battle",
    "description": "Grant every Synth 1 empty EE. Gain 1 empty EE for every active Cipher",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Reroute Power",
    "cost": 0,
    "color": "Green",
    "type": "Battle",
    "description": "Gain X Core Power. X is whatever amount of EE you’d like to pay.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Power Experiment",
    "cost": 0,
    "color": "Green",
    "type": "Battle",
    "description": "Gain X Core Power, X Cipher HP, and X Core Power. X is whatever amount of EE you’d like to pay.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Research Dividends",
    "cost": 5,
    "color": "Green",
    "type": "Battle",
    "description": "Gain 3 empty EE. Stun a minion for one turn.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Energy Surplus",
    "cost": 5,
    "color": "Green",
    "type": "Battle",
    "description": "Grant target ally X empty EE.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 9,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Control a minion’s attack for 2 turns. (D6 dmg)\nLoss: Double the next psychic attack’s effect.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 7,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Convert monster and minion damage into healing until your next turn.\nLoss: Double core power and cipher HP damage until your next turn.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 9,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Triple the next survival card’s effectiveness.\nLoss: Double the next psychic attack’s effectiveness and end your turn.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 8,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Restore 10 CP and deal 3 damage to all minions and titans.\nLoss: Lose 10 CP, deal 4 damage to all Ciphers.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 15,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Grant friendly active Ciphers X HP, where X is your total EE pool divided evenly by the number of Synths.\nLoss: Take core power damage in that amount.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 6,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Grant all Synths 2 empty EE, and deal 1 damage to all minions and titans.\nLoss: Each Synth loses 2 EE cells.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 30,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Deal X minion or titan damage where X = your current empty EE cells.\nLoss: Empty 30 EE cells at the beginning of your next turn.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Green Infusion",
    "cost": 8,
    "color": "Green",
    "type": "Infusion",
    "description": "Win: Stun X minions until your next turn where X= your Cipher’s current HP.\nLoss: Wesnik, Greenhouse Sentry loses 50% of their current HP.",
    "special_effects": "Infusion, win/loss effect"
  }
];

// Adding dummy survival cards for testing
for (let i = 0; i < 5; i++) {
    greenCards.push({
        id: uuidv4(),
        name: `Survival Protocol ${i + 1}`,
        cost: 2,
        color: "Green",
        type: "Survival",
        description: `A generic survival card for ${"Green"}.`,
        special_effects: ""
    });
}
