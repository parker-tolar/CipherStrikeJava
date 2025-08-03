'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating descriptions for character and item cards.
 *
 * It includes:
 * - `generateCardDescription`: An async function that generates a card description based on the provided input.
 * - `GenerateCardDescriptionInput`: The input type for the generateCardDescription function.
 * - `GenerateCardDescriptionOutput`: The output type for the generateCardDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCardDescriptionInputSchema = z.object({
  cardType: z.enum(['character', 'item']).describe('The type of the card.'),
  name: z.string().describe('The name of the card.'),
  attributes: z.record(z.string(), z.any()).describe('A map of attributes associated with the card.'),
});
export type GenerateCardDescriptionInput = z.infer<typeof GenerateCardDescriptionInputSchema>;

const GenerateCardDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated description of the card.'),
});
export type GenerateCardDescriptionOutput = z.infer<typeof GenerateCardDescriptionOutputSchema>;

export async function generateCardDescription(input: GenerateCardDescriptionInput): Promise<GenerateCardDescriptionOutput> {
  return generateCardDescriptionFlow(input);
}

const generateCardDescriptionPrompt = ai.definePrompt({
  name: 'generateCardDescriptionPrompt',
  input: {schema: GenerateCardDescriptionInputSchema},
  output: {schema: GenerateCardDescriptionOutputSchema},
  prompt: `You are a creative game writer specializing in cyberpunk-themed content.
  Your task is to generate a compelling description for a card, given its type, name, and attributes.

  Card Type: {{{cardType}}}
  Card Name: {{{name}}}
  Attributes: {{#each attributes}}{{{@key}}}: {{{this}}}
  {{/each}}

  Generate a concise and engaging description that captures the essence of the card within the cyberpunk setting.
  Make sure the description is no more than 100 words.
  `,
});

const generateCardDescriptionFlow = ai.defineFlow(
  {
    name: 'generateCardDescriptionFlow',
    inputSchema: GenerateCardDescriptionInputSchema,
    outputSchema: GenerateCardDescriptionOutputSchema,
  },
  async input => {
    const {output} = await generateCardDescriptionPrompt(input);
    return output!;
  }
);
