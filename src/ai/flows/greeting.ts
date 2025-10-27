'use server';

/**
 * @fileOverview A simple greeting flow to test AI integration.
 *
 * - generateGreeting - A function that generates a greeting.
 * - GenerateGreetingInput - The input type for the generateGreeting function.
 * - GenerateGreetingOutput - The return type for the generateGreeting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateGreetingInputSchema = z.object({
  name: z.string().describe('The name of the person to greet.'),
});
export type GenerateGreetingInput = z.infer<typeof GenerateGreetingInputSchema>;

const GenerateGreetingOutputSchema = z.object({
  greeting: z.string().describe('A creative greeting for the person.'),
});
export type GenerateGreetingOutput = z.infer<typeof GenerateGreetingOutputSchema>;


export async function generateGreeting(input: GenerateGreetingInput): Promise<GenerateGreetingOutput> {
  return greetingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'greetingPrompt',
  input: {schema: GenerateGreetingInputSchema},
  output: {schema: GenerateGreetingOutputSchema},
  prompt: `You are a friendly assistant. Create a short, creative, and friendly greeting in Indonesian for a person named {{{name}}}.`,
});


const greetingFlow = ai.defineFlow(
  {
    name: 'greetingFlow',
    inputSchema: GenerateGreetingInputSchema,
    outputSchema: GenerateGreetingOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
