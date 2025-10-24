
import type { IBSF_Prompt } from './types';

type QuestionBank = {
    [key in IBSF_Prompt['phase']]: IBSF_Prompt[];
}

export const questionBank: QuestionBank = {
  'check-in': [
    // Existing
    { 
      phase: 'check-in',
      framework: 'SFBT',
      question: 'What is one small success you have noticed that gives you hope for the next round?',
      difficulty: 'low',
      engagementType: 'reflective',
      languageMode: 'conventional',
    },
    { 
      phase: 'check-in',
      framework: 'SFBT',
      question: 'What is one small success your Synth noticed since the last battle that gives you hope for the next round?',
      difficulty: 'low',
      engagementType: 'reflective',
      languageMode: 'lore',
    },
    { 
      phase: 'check-in',
      framework: 'MI',
      question: 'On a scale of 1-10, how ready is your team to face the challenge right now? What makes it that number and not a lower one?',
      difficulty: 'low',
      engagementType: 'reflective',
      languageMode: 'conventional',
    },
    { 
      phase: 'check-in',
      framework: 'MI',
      question: 'On a scale of 1-10, how ready is your team to face the entity right now? What makes it that number and not a lower one?',
      difficulty: 'low',
      engagementType: 'reflective',
      languageMode: 'lore',
    },
    // 🧭 Enhancements
    { 
      phase: 'check-in',
      framework: 'DBT',
      question: 'Scan your emotional dashboard — which signal light has been blinking the most this week, and what message might it be sending?',
      difficulty: 'medium',
      engagementType: 'reflective',
      languageMode: 'lore',
    },
    { 
      phase: 'check-in',
      framework: 'DBT',
      question: 'Checking in with yourself, what emotion has been most present for you this week, and what is it telling you?',
      difficulty: 'medium',
      engagementType: 'reflective',
      languageMode: 'conventional',
    },
    { 
      phase: 'check-in',
      framework: 'SFBT',
      question: 'Think of one ally’s move last session that inspired you. What made it work, and how could you model that energy today?',
      difficulty: 'medium',
      engagementType: 'relational',
      languageMode: 'lore',
    },
     { 
      phase: 'check-in',
      framework: 'SFBT',
      question: 'Think of one thing a teammate did recently that was helpful. What made it effective, and how can the team do more of that?',
      difficulty: 'medium',
      engagementType: 'relational',
      languageMode: 'conventional',
    },
  ],

  'emotional-wave': [
    // Existing
    { 
      phase: 'emotional-wave',
      framework: 'DBT',
      question: 'A feedback loop of pure static washes over you. Name the core emotion this generates and how you can surf the noise without being consumed.',
      difficulty: 'medium',
      engagementType: 'experiential',
      languageMode: 'lore',
    },
    { 
      phase: 'emotional-wave',
      framework: 'DBT',
      question: 'The Titan projects an image of your greatest failure. What does it feel like in your body, and what skill can you use to tolerate this distress?',
      difficulty: 'high',
      engagementType: 'experiential',
      languageMode: 'lore',
    },
    // 🌊 Enhancements
    { 
      phase: 'emotional-wave',
      framework: 'DBT',
      question: 'The arena floods with a surge of past emotions. Which wave catches you off guard, and how can you stay balanced on your board instead of wiped out?',
      difficulty: 'medium',
      engagementType: 'experiential',
      languageMode: 'lore',
    },
    { 
      phase: 'emotional-wave',
      framework: 'ACT',
      question: 'You watch a difficult thought float across your HUD. Instead of deleting it, what would it look like to let it pass without chasing it?',
      difficulty: 'low',
      engagementType: 'mindfulness',
      languageMode: 'lore',
    },
     { 
      phase: 'emotional-wave',
      framework: 'ACT',
      question: 'Notice a difficult thought that is present right now. Instead of engaging with it, can you just observe it as a passing event in your mind?',
      difficulty: 'low',
      engagementType: 'mindfulness',
      languageMode: 'conventional',
    },
  ],

  'insight': [
    // Existing
    { 
      phase: 'insight',
      framework: 'CBT',
      question: 'A "doubt" subroutine is running in a loop, draining your energy. What core belief is powering this malicious code?',
      difficulty: 'high',
      engagementType: 'behavioral',
      languageMode: 'lore',
    },
    { 
      phase: 'insight',
      framework: 'CBT',
      question: 'Identify one automatic negative thought (ANT) that spawned a minion this turn. What is a more balanced, powerful thought you can replace it with?',
      difficulty: 'medium',
      engagementType: 'reflective',
      languageMode: 'lore',
    },
    // 🧠 Enhancements
    { 
      phase: 'insight',
      framework: 'MI',
      question: 'If part of you wants to keep things the same and another part wants to change, what does each side value most?',
      difficulty: 'high',
      engagementType: 'reflective',
    },
    { 
      phase: 'insight',
      framework: 'SFBT',
      question: 'Look at your character sheet — which trait or strength has quietly leveled up that you haven’t acknowledged yet?',
      difficulty: 'medium',
      engagementType: 'strengths-based',
      languageMode: 'lore',
    },
    { 
      phase: 'insight',
      framework: 'SFBT',
      question: 'Thinking about your own strengths, which one have you been using lately that you might not have given yourself credit for?',
      difficulty: 'medium',
      engagementType: 'strengths-based',
      languageMode: 'conventional',
    },
  ],

  'solution': [
    // Existing
    { 
      phase: 'solution',
      framework: 'SFBT',
      question: 'If you could patch one vulnerability in your team’s strategy for the next cycle, what small, actionable change would it be?',
      difficulty: 'medium',
      engagementType: 'behavioral',
      languageMode: 'lore',
    },
    { 
      phase: 'solution',
      framework: 'MI',
      question: "Imagine you've already succeeded. What was the very first step you took to break through the veil?",
      difficulty: 'low',
      engagementType: 'reflective',
      languageMode: 'lore',
    },
    // ⚙️ Enhancements
    { 
      phase: 'solution',
      framework: 'CBT',
      question: 'Your system identifies a repeating trigger in recent battles. What countermeasure could you deploy next round to disrupt that loop?',
      difficulty: 'medium',
      engagementType: 'behavioral',
      languageMode: 'lore',
    },
     { 
      phase: 'solution',
      framework: 'CBT',
      question: 'Think about a recent challenge. What is one practical thing you could do differently next time to change the outcome?',
      difficulty: 'medium',
      engagementType: 'behavioral',
      languageMode: 'conventional',
    },
    { 
      phase: 'solution',
      framework: 'SFBT',
      question: 'What’s one micro-upgrade your team can test this cycle that would prove you’re evolving together?',
      difficulty: 'low',
      engagementType: 'collaborative',
      languageMode: 'lore',
    },
  ],

  'commitment': [
    // Existing
    { 
      phase: 'commitment',
      framework: 'MI',
      question: "What is one action you will commit to this next cycle to bolster the team's defenses?",
      difficulty: 'low',
      engagementType: 'reflective',
      languageMode: 'lore',
    },
    { 
      phase: 'commitment',
      framework: 'SFBT',
      question: 'What pact will you make with your fireteam right now that will be a sign to everyone that you are working together?',
      difficulty: 'medium',
      engagementType: 'behavioral',
      languageMode: 'lore',
    },
    // 🔁 Enhancements
    { 
      phase: 'commitment',
      framework: 'CBT',
      question: 'If you hit resistance before the next mission, what thought pattern or skill will you deploy to stay on course?',
      difficulty: 'medium',
      engagementType: 'behavioral',
      languageMode: 'lore',
    },
    { 
      phase: 'commitment',
      framework: 'DBT',
      question: 'End this round with a “wise mind” check — what does that inner voice say about your next step?',
      difficulty: 'low',
      engagementType: 'mindfulness',
      languageMode: 'lore',
    },
    { 
      phase: 'commitment',
      framework: 'DBT',
      question: 'Checking in with your wisest self, what is one thing it would advise you to do next?',
      difficulty: 'low',
      engagementType: 'mindfulness',
      languageMode: 'conventional',
    },
  ],
};
