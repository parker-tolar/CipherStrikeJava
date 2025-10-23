
'use server';

/**
 * @fileOverview A deterministic flow for generating a single, state-driven therapeutic prompt during the Titan's Turn.
 *
 * - generateTitanChallenge - A function that selects a clinically-guided prompt based on game state.
 */

import {ai} from '@/ai/genkit';
import { 
    GenerateTitanChallengeInputSchema, 
    type GenerateTitanChallengeInput, 
    TitanTurnPayloadSchema,
    type TitanTurnPayload,
    type IBSF_Prompt,
    type GameState,
} from '@/lib/types';
import { questionBank } from '@/lib/question-bank';

type IBSFPhase = IBSF_Prompt['phase'];

function getIBSFPhaseForState(gameState: GameState): IBSFPhase {
    const { veilIntegrity, turnCount } = gameState;

    // The first turn is always a check-in
    if (turnCount === 1) {
        return 'check-in';
    }
    
    // Pacing based on veil integrity
    if (veilIntegrity > 75) {
        // Low intensity: Focus on reflection and hope
        return Math.random() > 0.5 ? 'check-in' : 'commitment';
    } else if (veilIntegrity > 50) {
        // Medium intensity: Focus on identifying challenges
        return Math.random() > 0.5 ? 'emotional-wave' : 'insight';
    } else if (veilIntegrity > 25) {
        // High intensity: Focus on problem-solving
        return Math.random() > 0.5 ? 'insight' : 'solution';
    } else {
        // Final push: Focus on action and future plans
        return Math.random() > 0.5 ? 'solution' : 'commitment';
    }
}


export async function generateTitanChallenge(input: GenerateTitanChallengeInput): Promise<TitanTurnPayload> {
  return generateTitanChallengeFlow(input);
}


const generateTitanChallengeFlow = ai.defineFlow(
  {
    name: 'generateTitanChallengeFlow',
    inputSchema: GenerateTitanChallengeInputSchema,
    outputSchema: TitanTurnPayloadSchema,
  },
  async ({ d20Roll, gameState }) => {
    
    let phase = getIBSFPhaseForState(gameState);

    // Ensure 'check-in' only happens on the first turn and isn't selected randomly after.
    if (gameState.turnCount > 1 && phase === 'check-in') {
      phase = 'commitment'; // Default to commitment if check-in is selected after turn 1
    }
    
    const possiblePrompts = questionBank[phase];
    const selectedPrompt = possiblePrompts[Math.floor(Math.random() * possiblePrompts.length)];

    const threat = `My mind screams across the void with the force of a ${d20Roll}-star supernova. Your reality fractures.`

    return {
      threat,
      prompt: selectedPrompt,
    };
  }
);
