// This is a server action.
'use server';

/**
 * @fileOverview A Genkit flow for providing contextual help for the Fixed Deposit calculator, 
 * incorporating current interest rates using a Large Language Model.
 *
 * - getContextualHelp - A function that retrieves contextual help for a given field.
 * - ContextualHelpInput - The input type for the getContextualHelp function.
 * - ContextualHelpOutput - The return type for the getContextualHelp function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema
const ContextualHelpInputSchema = z.object({
  field: z.string().describe('The name of the field to get help for (e.g., FD Amount, FD Period, Interest, Compounding Frequency).'),
});
export type ContextualHelpInput = z.infer<typeof ContextualHelpInputSchema>;

// Define the output schema
const ContextualHelpOutputSchema = z.object({
  helpText: z.string().describe('The contextual help text for the specified field, incorporating current interest rates.'),
});
export type ContextualHelpOutput = z.infer<typeof ContextualHelpOutputSchema>;

// Define the tool to fetch current interest rates (example, replace with actual implementation)
const getCurrentInterestRates = ai.defineTool(
  {
    name: 'getCurrentInterestRates',
    description: 'Retrieves current fixed deposit interest rates from the internet.',
    inputSchema: z.object({
      bank: z.string().optional().describe('The bank for which to retrieve interest rates. Optional.'),
    }),
    outputSchema: z.string().describe('A summary of current fixed deposit interest rates.'),
  },
  async (input) => {
    // Placeholder implementation: Replace with actual API call or data retrieval
    console.log('getCurrentInterestRates called with', input);
    return `Current interest rates are between 6% and 8% depending on the bank and period.`;
  }
);

// Define the prompt
const contextualHelpPrompt = ai.definePrompt({
  name: 'contextualHelpPrompt',
  input: {schema: ContextualHelpInputSchema},
  output: {schema: ContextualHelpOutputSchema},
  tools: [getCurrentInterestRates],
  prompt: `You are a financial assistant providing contextual help for a Fixed Deposit calculator.

  The user is asking for help with the following field: {{{field}}}

  In your response, incorporate current interest rates using the getCurrentInterestRates tool to provide the most up-to-date and relevant information to the user.
  For example if the field is "FD Amount", explain what it is and how it affects the maturity amount, also include a short description of the factors that impact interest rates and how the user can maximize their earnings.
`,
});

// Define the flow
const contextualHelpFlow = ai.defineFlow(
  {
    name: 'contextualHelpFlow',
    inputSchema: ContextualHelpInputSchema,
    outputSchema: ContextualHelpOutputSchema,
  },
  async input => {
    const {output} = await contextualHelpPrompt(input);
    return output!;
  }
);

/**
 * Retrieves contextual help for a given field in the Fixed Deposit calculator.
 * @param input - The input containing the field to get help for.
 * @returns The contextual help text.
 */
export async function getContextualHelp(input: ContextualHelpInput): Promise<ContextualHelpOutput> {
  return contextualHelpFlow(input);
}
