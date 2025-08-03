'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating cyberpunk-themed card names.
 *
 * The flow takes no input and returns a generated card name.
 * - generateCardName - A function that returns a generated card name.
 * - GenerateCardNameOutput - The return type for the generateCardName function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCardNameOutputSchema = z.object({
  cardName: z.string().describe('The generated cyberpunk-themed card name.'),
});
export type GenerateCardNameOutput = z.infer<typeof GenerateCardNameOutputSchema>;

export async function generateCardName(): Promise<GenerateCardNameOutput> {
  return generateCardNameFlow();
}

const prompt = ai.definePrompt({
  name: 'generateCardNamePrompt',
  output: {schema: GenerateCardNameOutputSchema},
  prompt: `You are a creative AI assistant specializing in generating names for a cyberpunk-themed game.
  Generate a unique and evocative card name that fits the cyberpunk genre. The name should be concise and memorable.
  Here are some examples of cyberpunk card names: "Neural Overload", "Cybernetic Enhancement", "Glitch Protocol", "Data Breach", "Reality Glitch".`,
});

const generateCardNameFlow = ai.defineFlow({
  name: 'generateCardNameFlow',
  outputSchema: GenerateCardNameOutputSchema,
}, async () => {
  const {output} = await prompt({});
  return output!;
});