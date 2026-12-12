import { env } from '../../config/environment.js';
import { GeminiAdapter } from '../adapters/gemini.adapter.js';
import { MockAIAdapter } from '../adapters/mock.adapter.js';
import { OpenAIAdapter } from '../adapters/openai.adapter.js';
import type { AIProvider } from '../interfaces/ai-provider.interface.js';
import logger from '../../infrastructure/logger/winston.js';
import { AIGateway } from './ai.gateway.js';

type ProviderName = 'mock' | 'openai' | 'gemini';

function createAIProvider(providerName: ProviderName): AIProvider | undefined {
  switch (providerName) {
    case 'mock':
      return new MockAIAdapter();

    case 'openai':
      if (!env.OPENAI_API_KEY?.trim()) {
        logger.warn('Skipping unconfigured AI provider', {
          provider: 'openai',
          missingEnvironmentVariable: 'OPENAI_API_KEY',
        });
        return undefined;
      }

      return new OpenAIAdapter(env.OPENAI_API_KEY, env.OPENAI_MODEL, env.AI_TIMEOUT_MS);

    case 'gemini':
      if (!env.GEMINI_API_KEY?.trim()) {
        logger.warn('Skipping unconfigured AI provider', {
          provider: 'gemini',
          missingEnvironmentVariable: 'GEMINI_API_KEY',
        });
        return undefined;
      }

      return new GeminiAdapter(env.GEMINI_API_KEY, env.GEMINI_MODEL, env.AI_TIMEOUT_MS);

    default: {
      const unsupportedProvider: never = providerName;
      throw new Error(`Unsupported AI provider: ${unsupportedProvider}`);
    }
  }
}

function getProviderOrder(): ProviderName[] {
  if (env.AI_PROVIDER === 'mock') {
    return ['mock'];
  }

  const fallbackOrder: ProviderName[] = ['gemini', 'openai'];
  return [
    env.AI_PROVIDER,
    ...fallbackOrder.filter((providerName) => providerName !== env.AI_PROVIDER),
  ];
}

export function createAIGateway(): AIGateway {
  const providers = getProviderOrder()
    .map(createAIProvider)
    .filter((provider): provider is AIProvider => provider !== undefined);

  return new AIGateway(providers);
}
