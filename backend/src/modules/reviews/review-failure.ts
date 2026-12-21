import { ZodError } from 'zod';
import { FailureReason } from '../../generated/prisma/enums.js';

export type ReviewFailure = {
  reason: FailureReason;
  message: string;
};

const NETWORK_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EPIPE',
]);

const TIMEOUT_ERROR_NAMES = new Set(['TimeoutError', 'AbortError', 'APIConnectionTimeoutError']);

type ErrorDetails = {
  name: string;
  message: string;
  status?: number;
  code?: string;
};

function readErrorDetails(error: unknown): ErrorDetails {
  if (typeof error !== 'object' || error === null) {
    return { name: '', message: String(error) };
  }

  const candidate = error as {
    name?: unknown;
    message?: unknown;
    status?: unknown;
    code?: unknown;
    cause?: { code?: unknown };
  };

  const code = candidate.code ?? candidate.cause?.code;

  return {
    name: typeof candidate.name === 'string' ? candidate.name : '',
    message: typeof candidate.message === 'string' ? candidate.message : '',
    // AI SDK errors (Gemini, OpenAI) carry the HTTP status as a number.
    status: typeof candidate.status === 'number' ? candidate.status : undefined,
    code: typeof code === 'string' ? code : undefined,
  };
}

/**
 * Turns whatever the AI layer threw into a reason and a message that is useful to the
 * person looking at a failed review. Anything unrecognised stays INTERNAL_ERROR.
 */
export function classifyReviewFailure(error: unknown): ReviewFailure {
  const details = readErrorDetails(error);

  if (
    TIMEOUT_ERROR_NAMES.has(details.name) ||
    details.code === 'ETIMEDOUT' ||
    /timed? ?out|timeout/i.test(details.message)
  ) {
    return {
      reason: FailureReason.TIMEOUT,
      message: 'The AI service took too long to respond. Please try again.',
    };
  }

  if (
    error instanceof ZodError ||
    details.name === 'SyntaxError' ||
    /returned (an empty response|invalid json)/i.test(details.message)
  ) {
    return {
      reason: FailureReason.INVALID_AI_RESPONSE,
      message: 'The AI service returned a response that could not be used. Please try again.',
    };
  }

  if (
    details.status !== undefined ||
    (details.code !== undefined && NETWORK_ERROR_CODES.has(details.code)) ||
    /fetch failed|rate limit|quota|overloaded|unavailable/i.test(details.message)
  ) {
    return {
      reason: FailureReason.PROVIDERS_UNAVAILABLE,
      message: 'The AI service is temporarily unavailable. Please try again in a few minutes.',
    };
  }

  return {
    reason: FailureReason.INTERNAL_ERROR,
    message: 'Review processing failed after all retry attempts',
  };
}
