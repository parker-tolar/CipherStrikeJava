import type { CipherCardData } from "@/lib/types";

export const cipherCards: CipherCardData[] = [
  {
    id: "cipher-1",
    front: {
      name: "Ixital, the Chronobeast",
      hp: "5HP",
      color: "Blue",
      type: "Cipher",
      description: "+1: Look at the top 3 cards of your battle deck. Arrange them in any order you’d like. Put them back on top. Draw one battle card.\n-3: Move all minions back 3 spaces.\n-10: Do 12% veil integrity OR 12 titan damage, then flip a coin. If it is heads, repeat this",
      special_effects: "Cipher abilities"
    },
    back: {
      name: "Ixital, Ascended",
      hp: "5HP",
      color: "Blue",
      type: "Cipher",
      description: "+2: Look at the top 4 cards of your battle deck. Arrange them in any order. Put them back on top. Draw 2 battle cards.\n-4: Move all minions back 3 spaces and deal 5 titan damage.\n-10: Deal 15 titan damage. Flip a coin twice. For each heads, repeat this ability.",
      special_effects: "Cipher abilities"
    }
  },
  {
    id: "cipher-2",
    front: {
      name: "Wesnik, Greenhouse Sentry",
      hp: "5HP",
      color: "Green",
      type: "Cipher",
      description: "+2: Deal 2 damage to a minion or titan, draw a survival card.\n-2: Deal 3 damage to all minions, draw a survival card.\n-6: Paralyze 3 minions until your next turn, deal 3 damage to a titan.\n-20: Refresh your EE, draw 1 survival card and 1 battle/infusion card. Cast them without paying their costs. Infused cards don’t trigger knowledge checks if cast this way.",
      special_effects: "Cipher abilities"
    },
    back: {
      name: "Wesnik, Ascended",
      hp: "5HP",
      color: "Green",
      type: "Cipher",
      description: "+2: Deal 4 damage to a minion or titan, draw a survival card.\n-2: Deal 5 damage to all minions, draw a survival card.\n-6: Paralyze all minions until your next turn, deal 3 damage to a titan.\n-20: Refresh your EE, draw 2 survival cards and 2 battle/infusion cards. Cast them without paying their costs. Infused cards don’t trigger knowledge checks if cast this way.",
      special_effects: "Cipher abilities"
    }
  },
  {
    id: "cipher-3",
    front: {
      name: "Urana, Pride Guardian",
      hp: "5HP",
      color: "White",
      type: "Cipher",
      description: "+1: Deal 1 damage to all minions, gain 1 core power and 2 Cipher HP for each minion hit.\n-10: Gain 10 CP for every active Cipher.\n-20: Deal 10 damage to a minion or titan. Gain 20 CP.",
      special_effects: "Cipher abilities"
    },
    back: {
      name: "Urana, Ascended",
      hp: "5HP",
      color: "White",
      type: "Cipher",
      description: "+2: Deal 2 damage to all minions, gain 2 core power and 2 Cipher HP for each minion hit.\n-20: Gain 20 CP for every active Cipher.\n-40: Deal 20 damage to a minion or titan. Gain 40 CP.",
      special_effects: "Cipher abilities"
    }
  },
  {
    id: "cipher-4",
    front: {
      name: "Orion, Starborn Phoenix",
      hp: "5HP",
      color: "Red",
      type: "Cipher",
      description: "+2: Deal 4 damage to a minion or the titan. Flip a coin, if its heads, draw 2 survival cards.\n-4: Recharge 3 empty EE. Draw one survival card and one battle card.\n-12: Deal 12 titan damage, draw 2 battle cards.",
      special_effects: "Cipher abilities"
    },
    back: {
      name: "Orion, Ascended",
      hp: "5HP",
      color: "Red",
      type: "Cipher",
      description: "+2: Deal 7 damage to a minion or titan. Flip a coin, if its heads, draw 2 survival cards.\n-4: Recharge 5 empty EE. Draw one survival card and one battle card.\n-12: Deal 25 titan damage, draw 2 battle cards.",
      special_effects: "Cipher abilities"
    }
  }
];
