import { Amplify, type ResourcesConfig } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const outputModules = import.meta.glob('../../amplify_outputs.json', {
  eager: true,
}) as Record<string, { default?: Record<string, unknown> } | Record<string, unknown>>;

const rawModule = Object.values(outputModules)[0];
const outputs =
  rawModule && 'default' in rawModule && rawModule.default
    ? rawModule.default
    : rawModule;

let amplifyReady = false;

if (outputs && typeof outputs === 'object' && Object.keys(outputs).length > 0) {
  try {
    Amplify.configure(outputs as unknown as ResourcesConfig);
    amplifyReady = Boolean((outputs as { data?: unknown }).data);
  } catch (err) {
    console.warn('Amplify configuration skipped:', err);
  }
}

let cachedClient: ReturnType<typeof generateClient<Schema>> | null = null;

export function isAmplifyConfigured(): boolean {
  return amplifyReady;
}

export function getAmplifyDataClient() {
  if (!amplifyReady) return null;
  if (!cachedClient) {
    cachedClient = generateClient<Schema>();
  }
  return cachedClient;
}
