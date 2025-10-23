
'use server';

/**
 * @fileOverview A Genkit flow for generating a dynamic, clinically-guided challenge during the Titan's Turn.
 *
 * - generateTitanChallenge - A function that generates a threat and a series of therapeutic prompts.
 */

import {ai} from '@/ai/genkit';
import { 
    GenerateTitanChallengeInputSchema, 
    type GenerateTitanChallengeInput, 
    TitanTurnPayloadSchema,
    type TitanTurnPayload
} from '@/lib/types';


export async function generateTitanChallenge(input: GenerateTitanChallengeInput): Promise<TitanTurnPayload> {
  return generateTitanChallengeFlow(input);
}

const generateTitanChallengePrompt = ai.definePrompt({
  name: 'generateTitanChallengePrompt',
  input: {schema: GenerateTitanChallengeInputSchema},
  output: {schema: TitanTurnPayloadSchema},
  prompt: `You are a Clinical Game Master for a dark cyberpunk cosmic horror TTRPG called 'Cipher Strike'.
  Your task is to generate a clinically-guided, dynamic discussion for the players during the Titan's turn, using the Integrated Behavioral Solutions Framework (IBSF).

  The players have just rolled a d20 to determine the intensity of the Titan's psychic assault.
  The roll is: {{{d20Roll}}}.
  The current game state is: {{{json gameState}}}

  Based on this information, you must generate a challenge package with the following components:

  1.  **Threat:** A short, menacing threat from the Titan. It should feel cosmic and terrifying. Incorporate the d20 roll value into the threat to show its magnitude. For example, "My mind screams across the void with the force of a {{{d20Roll}}}-star supernova."

  2.  **Prompts:** Generate an array of EXACTLY FIVE (5) therapeutic discussion prompts. Each prompt must correspond to one of the five IBSF phases. The prompts should be creative and tied to the game's cyberpunk/cosmic horror lore, but maintain clinical fidelity.

  Here are the IBSF phases and their corresponding therapeutic frameworks:
    - **check-in (SFBT/MI):** Focus on recent successes, hope, and readiness.
    - **emotional-wave (DBT):** Focus on identifying and managing strong emotions.
    - **insight (CBT):** Focus on identifying and reframing negative thought patterns (e.g., minions of 'doubt' or 'fear').
    - **solution (SFBT/MI):** Focus on small, actionable experiments or strategies for the next turn.
    - **commitment (MI/SFBT):** Focus on intentions, pacts, and accountability within the team.

  For each prompt, you must define the \`phase\`, \`framework\`, \`question\`, \`difficulty\`, and \`engagementType\`.

  Example prompt structure:
  {
    "phase": "check-in",
    "framework": "SFBT",
    "question": "What is one small success your Synth noticed since the last battle that gives you hope for the next round?",
    "difficulty": "low",
    "engagementType": "reflective"
  }

  Now, generate the full payload for the d20 roll of {{{d20Roll}}}.
  `,
});

const generateTitanChallengeFlow = ai.defineFlow(
  {
    name: 'generateTitanChallengeFlow',
    inputSchema: GenerateTitanChallengeInputSchema,
    outputSchema: TitanTurnPayloadSchema,
  },
  async (input) => {
    const {output} = await generateTitanChallengePrompt(input);
    return output!;
  }
);
