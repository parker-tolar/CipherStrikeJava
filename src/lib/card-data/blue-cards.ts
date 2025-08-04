import type { GameCardData } from "@/lib/types";
import { v4 as uuidv4 } from 'uuid';

export const blueCards: GameCardData[] = [
    {
    "id": uuidv4(),
    "name": "Temporal Guard",
    "cost": "5EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Block the effect of the next psychic attack.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Future Circuitry",
    "cost": "2EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Draw 2 survival cards and one battle card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Temporal Displacement",
    "cost": "1EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Move a minion back one space, draw a survival card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Rapid Cooling",
    "cost": "3EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Stun a minion until your next turn. Draw a battle card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Chronosurge",
    "cost": "12EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Gain 1 empty EE to all other Synths, draw 2 survival cards, take an extra turn after this one.",
    "special_effects": "Extra turn"
  },
  {
    "id": uuidv4(),
    "name": "Chronoshield",
    "cost": "12EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Gain 1 empty EE to all other Synths, draw 2 survival cards, take an extra turn after this one.",
    "special_effects": "Extra turn"
  },
  {
    "id": uuidv4(),
    "name": "Temporal Paradox",
    "cost": "4EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Discard 2 cards to grant all other Synths +2 damage until your next turn.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Projection Model",
    "cost": "6EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Draw 2 battle cards, 2 survival cards, and deal 3 minion or titan damage.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Ctrl+C/Ctrl+V",
    "cost": "3EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Duplicate target battle or survival card played this turn. Draw a survival card.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Temporal Strike",
    "cost": "14EE",
    "color": "Blue",
    "type": "Battle",
    "description": "Deal 7 damage to a minion or titan and move up to 7 minions back 2 spaces.",
    "special_effects": ""
  },
  {
    "id": uuidv4(),
    "name": "Blue Infusion",
    "cost": "8EE",
    "color": "Blue",
    "type": "Infusion",
    "description": "Win: Return up to 5 minions to the Negativity Nexus, regain 10 core power.\nLoss: Advance a minion to your Cipher, it attacks immediately. Lose that much Cipher HP and core power.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Blue Infusion",
    "cost": "12EE",
    "color": "Blue",
    "type": "Infusion",
    "description": "Win: Look at the next five cards in your battle deck and arrange them in any order. Play the top two cards without paying their costs. Any infused effects win conditions are played without knowledge checks.\nLoss: Look through your battle deck until you find the top two infusions. You suffer those loss effects.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Blue Infusion",
    "cost": "12EE",
    "color": "Blue",
    "type": "Infusion",
    "description": "Win: Play the top 3 survival cards without paying their EE cost.\nLoss: Suffer the loss effect of the next infusion card in your battle deck. Then shuffle.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Blue Infusion",
    "cost": "9EE",
    "color": "Blue",
    "type": "Infusion",
    "description": "Win: Deal 3 minion damage, 3 titan damage, and draw 3 survival cards.\nLoss: Destroy 2 EE cells, discard 2 survival cards or battle cards, and lose 10 core power.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Blue Infusion",
    "cost": "3EE",
    "color": "Blue",
    "type": "Infusion",
    "description": "Win: Return a minion to the Negativity Nexus and gain 2 empty EE cells.\nLoss: Destroy 2 EE cells.",
    "special_effects": "Infusion, win/loss effect"
  },
  {
    "id": uuidv4(),
    "name": "Blue Infusion",
    "cost": "6EE",
    "color": "Blue",
    "type": "Infusion",
    "description": "Win: Reduce core power loss by an additional 50% until your next turn.\nLoss: Suffer 50% additional Cipher and core power damage.",
    "special_effects": "Infusion, win/loss effect"
  }
];
