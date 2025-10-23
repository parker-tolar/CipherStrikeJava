
import type { IBSF_Prompt } from './types';

type QuestionBank = {
    [key in IBSF_Prompt['phase']]: IBSF_Prompt[];
}

export const questionBank: QuestionBank = {
    'check-in': [
        { 
            phase: 'check-in', 
            framework: 'SFBT', 
            question: 'What is one small success your Synth noticed since the last battle that gives you hope for the next round?', 
            difficulty: 'low', 
            engagementType: 'reflective' 
        },
        { 
            phase: 'check-in', 
            framework: 'MI', 
            question: 'On a scale of 1-10, how ready is your team to face the entity right now? What makes it that number and not a lower one?', 
            difficulty: 'low', 
            engagementType: 'reflective' 
        },
    ],
    'emotional-wave': [
        { 
            phase: 'emotional-wave', 
            framework: 'DBT', 
            question: 'A feedback loop of pure static washes over you. Name the core emotion this generates and how you can surf the noise without being consumed.', 
            difficulty: 'medium', 
            engagementType: 'experiential' 
        },
        { 
            phase: 'emotional-wave', 
            framework: 'DBT', 
            question: 'The Titan projects an image of your greatest failure. What does it feel like in your body, and what skill can you use to tolerate this distress?', 
            difficulty: 'high', 
            engagementType: 'experiential' 
        },
    ],
    'insight': [
        { 
            phase: 'insight', 
            framework: 'CBT', 
            question: 'A "doubt" subroutine is running in a loop, draining your energy. What core belief is powering this malicious code?', 
            difficulty: 'high', 
            engagementType: 'behavioral' 
        },
        { 
            phase: 'insight', 
            framework: 'CBT', 
            question: 'Identify one automatic negative thought (ANT) that spawned a minion this turn. What is a more balanced, powerful thought you can replace it with?', 
            difficulty: 'medium', 
            engagementType: 'reflective' 
        },
    ],
    'solution': [
        { 
            phase: 'solution', 
            framework: 'SFBT', 
            question: 'If you could patch one vulnerability in your team’s strategy for the next cycle, what small, actionable change would it be?', 
            difficulty: 'medium', 
            engagementType: 'behavioral' 
        },
        { 
            phase: 'solution', 
            framework: 'MI', 
            question: 'Imagine you\'ve already succeeded. What was the very first step you took to break through the veil?', 
            difficulty: 'low', 
            engagementType: 'reflective' 
        },
    ],
    'commitment': [
        { 
            phase: 'commitment', 
            framework: 'MI', 
            question: 'What is one action you will commit to this next cycle to bolster the team\'s defenses?', 
            difficulty: 'low', 
            engagementType: 'reflective' 
        },
        { 
            phase: 'commitment', 
            framework: 'SFBT', 
            question: 'What pact will you make with your fireteam right now that will be a sign to everyone that you are working together?', 
            difficulty: 'medium', 
            engagementType: 'behavioral' 
        },
    ],
};
