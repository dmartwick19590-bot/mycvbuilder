import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { AI_MODEL } from './config';

export const ai = genkit({
  plugins: [googleAI()],
  model: `googleai/${AI_MODEL}`,
});
