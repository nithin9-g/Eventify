import { defineFunction } from '@aws-amplify/backend';

export const aiPlanner = defineFunction({
  name: 'ai-planner',
  entry: './handler.ts',
  timeoutSeconds: 30,
  environment: {
    BEDROCK_MODEL_ID: process.env.BEDROCK_MODEL_ID || 'amazon.nova-lite-v1:0',
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '',
  },
});
