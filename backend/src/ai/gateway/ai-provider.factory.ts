import { env } from '../../config/environment.js';
import { GeminiAdapter } from '../adapters/gemini.adapter.js';
import { MockAIAdapter } from '../adapters/mock.adapter.js';
import { OpenAIAdapter } from '../adapters/openai.adapter.js';
import type { AIProvider } from '../interfaces/ai-provider.interface.js';
import { AIGateway } from './ai.gateway.js';

function createAIProvider(): AIProvider {
  switch (env.AI_PROVIDER) {
    case 'mock':
      return new MockAIAdapter();

    case 'openai':
      if (!env.OPENAI_API_KEY?.trim()) {
        throw new Error('OPENAI_API_KEY is required when AI_PROVIDER is openai');
      }

      return new OpenAIAdapter(env.OPENAI_API_KEY, env.OPENAI_MODEL);

    case 'gemini':
      if (!env.GEMINI_API_KEY?.trim()) {
        throw new Error('GEMINI_API_KEY is required when AI_PROVIDER is gemini');
      }

      return new GeminiAdapter(env.GEMINI_API_KEY, env.GEMINI_MODEL);

    default: {
      const unsupportedProvider: never = env.AI_PROVIDER;
      throw new Error(`Unsupported AI provider: ${unsupportedProvider}`);
    }
  }
}

export function createAIGateway(): AIGateway {
  return new AIGateway(createAIProvider());
}
