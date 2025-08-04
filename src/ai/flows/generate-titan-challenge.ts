'use server';

/**
 * @fileOverview A Genkit flow for generating a dynamic challenge during the Titan's Turn.
 *
 * - generateTitanChallenge - A function that generates a threat and a question.
 */

import {ai} from '@/ai/genkit';
import { 
    GenerateTitanChallengeInputSchema, 
    type GenerateTitanChallengeInput, 
    GenerateTitanChallengeOutputSchema,
    type GenerateTitanChallengeOutput
} from '@/lib/types';


export async function generateTitanChallenge(input: GenerateTitanChallengeInput): Promise<GenerateTitanChallengeOutput> {
  return generateTitanChallengeFlow(input);
}

const generateTitanChallengePrompt = ai.definePrompt({
  name: 'generateTitanChallengePrompt',
  input: {schema: GenerateTitanChallengeInputSchema},
  output: {schema: GenerateTitanChallengeOutputSchema},
  prompt: `You are the Game Master for a dark cyberpunk cosmic horror TTRPG called 'Cipher Strike'.
  Your task is to generate a challenge for the players during the Titan's turn.

  The players have just rolled a d20 to determine the intensity of the Titan's psychic assault.
  The roll is: {{{d20Roll}}}.

  Based on this roll, you must generate a challenge package with the following components:

  1.  **Threat:** A short, menacing threat from the Titan. It should feel cosmic and terrifying. Incorporate the d20 roll value into the threat to show its magnitude. For example, "My mind screams across the void with the force of a {{{d20Roll}}}-star supernova."

  2.  **Challenge Type:** Randomly decide if the challenge will be 'multiple_choice' or 'short_answer'.

  3.  **Question:** Create a single, cryptic question steeped in cyberpunk and cosmic horror lore. The question should be challenging but solvable.

  4.  **Options (for multiple_choice only):** If the challenge type is 'multiple_choice', provide exactly four options. The FIRST option you provide MUST be the correct answer. The other three should be plausible but incorrect distractors.

  Do not provide options if the challenge type is 'short_answer'.

  Example for a multiple-choice question:
  - Question: "Which forgotten star first whispered the echo of the void?"
  - Options: ["Alnair", "Xylos", "The Cygnus Rift", "Orion's Belt"]

  Example for a short-answer question:
  - Question: "What is the frequency of the pulse that unlocks the Ghost-in-the-Machine's true name?"

  Now, generate the challenge for the d20 roll of {{{d20Roll}}}.`,
});

const generateTitanChallengeFlow = ai.defineFlow(
  {
    name: 'generateTitanChallengeFlow',
    inputSchema: GenerateTitanChallengeInputSchema,
    outputSchema: GenerateTitanChallengeOutputSchema,
  },
  async (input) => {
    const {output} = await generateTitanChallengePrompt(input);
    return output!;
  }
);
