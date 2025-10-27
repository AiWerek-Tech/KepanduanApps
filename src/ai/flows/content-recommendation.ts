'use server';

/**
 * @fileOverview A content recommendation AI agent.
 *
 * - recommendContent - A function that handles the content recommendation process.
 * - RecommendContentInput - The input type for the recommendContent function.
 * - RecommendContentOutput - The return type for the recommendContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendContentInputSchema = z.object({
  userProfile: z
    .object({
      userId: z.string().describe('The unique identifier of the user.'),
      interests: z.array(z.string()).describe('The interests of the user as a list of strings.'),
      progress: z
        .record(z.string(), z.number())
        .describe('The progress of the user in each module (module ID to completion percentage).'),
      role: z.enum(['Adventurer', 'Pathfinder', 'Master Guide']).describe('The role of the user.'),
    })
    .describe('The profile of the user.'),
  availableContent: z
    .array(z.object({
      moduleId: z.string().describe('The unique identifier of the module.'),
      title: z.string().describe('The title of the module.'),
      description: z.string().describe('A brief description of the module.'),
      category: z.string().describe('The category of the module.'),
      classType: z.string().describe('The class type of the module (Adventurer, Pathfinder, Master Guide).'),
    }))
    .describe('The list of available content modules.'),
  numberOfRecommendations: z
    .number()
    .int()
    .positive()
    .default(3) // Provide a default value
    .describe('The number of content recommendations to return.'),
});

export type RecommendContentInput = z.infer<typeof RecommendContentInputSchema>;

const RecommendContentOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      moduleId: z.string().describe('The unique identifier of the recommended module.'),
      reason: z.string().describe('The reason why this module is recommended for the user.'),
    })
  ).describe('A list of recommended content modules with reasons.'),
});

export type RecommendContentOutput = z.infer<typeof RecommendContentOutputSchema>;

export async function recommendContent(input: RecommendContentInput): Promise<RecommendContentOutput> {
  return recommendContentFlow(input);
}

const recommendContentPrompt = ai.definePrompt({
  name: 'recommendContentPrompt',
  input: {schema: RecommendContentInputSchema},
  output: {schema: RecommendContentOutputSchema},
  prompt: `You are a content recommendation system for an educational platform called Adventist Youth Junior Club Management System.

  Based on the user's profile, their interests, their progress, and the available content, recommend the most relevant content modules for the user.

  User Profile:
  {{json userProfile}}

  Available Content:
  {{json availableContent}}

  Number of Recommendations: {{numberOfRecommendations}}

  Consider the following factors when making recommendations:
  - The user's interests should align with the content category and description.
  - The user's progress should indicate their readiness for the content (e.g., don't recommend advanced content if they haven't completed the basics).
  - The user's role (Adventurer, Pathfinder, Master Guide) should match the content's class type.

  Format your response as a JSON object with a "recommendations" field. Each recommendation should include the "moduleId" and a brief "reason" for the recommendation.
  `,
});

const recommendContentFlow = ai.defineFlow(
  {
    name: 'recommendContentFlow',
    inputSchema: RecommendContentInputSchema,
    outputSchema: RecommendContentOutputSchema,
  },
  async input => {
    const {output} = await recommendContentPrompt(input);
    return output!;
  }
);
