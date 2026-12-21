import { describe, expect, it } from 'vitest';
import { ZodError } from 'zod';
import { classifyReviewFailure } from '../../src/modules/reviews/review-failure.js';

const withProps = (message: string, props: Record<string, unknown>, name = 'Error') =>
  Object.assign(new Error(message), { name, ...props });

describe('classifyReviewFailure', () => {
  it.each([
    ['an HTTP 503 from the provider', withProps('Service Unavailable', { status: 503 })],
    ['an HTTP 429 rate limit', withProps('Too many requests', { status: 429 })],
    ['a rejected API key (401)', withProps('API key not valid', { status: 401 })],
    ['a refused connection', withProps('connect failed', { code: 'ECONNREFUSED' })],
    [
      'a DNS failure wrapped in a cause',
      Object.assign(new Error('x'), { cause: { code: 'ENOTFOUND' } }),
    ],
    ['a fetch failure', new TypeError('fetch failed')],
    ['a quota message', new Error('You exceeded your current quota')],
  ])('treats %s as PROVIDERS_UNAVAILABLE', (_name, error) => {
    expect(classifyReviewFailure(error).reason).toBe('PROVIDERS_UNAVAILABLE');
  });

  it.each([
    [
      'an abort-signal timeout',
      withProps('The operation was aborted due to timeout', {}, 'TimeoutError'),
    ],
    ['an SDK timeout', withProps('Request timed out.', {}, 'APIConnectionTimeoutError')],
    ['ETIMEDOUT', withProps('x', { code: 'ETIMEDOUT' })],
  ])('treats %s as TIMEOUT', (_name, error) => {
    expect(classifyReviewFailure(error).reason).toBe('TIMEOUT');
  });

  it.each([
    ['an empty response', new Error('Gemini returned an empty response')],
    ['invalid JSON text', new Error('OpenAI returned invalid JSON')],
    ['a JSON parse error', new SyntaxError('Unexpected token')],
    ['a schema validation error', new ZodError([])],
  ])('treats %s as INVALID_AI_RESPONSE', (_name, error) => {
    expect(classifyReviewFailure(error).reason).toBe('INVALID_AI_RESPONSE');
  });

  it('keeps unknown errors as INTERNAL_ERROR with the original message', () => {
    expect(classifyReviewFailure(new Error('Persistent AI error'))).toEqual({
      reason: 'INTERNAL_ERROR',
      message: 'Review processing failed after all retry attempts',
    });
    expect(classifyReviewFailure('boom').reason).toBe('INTERNAL_ERROR');
    expect(classifyReviewFailure(null).reason).toBe('INTERNAL_ERROR');
  });

  it('gives every reason a message that is safe to show to a user', () => {
    const errors = [
      withProps('x', { status: 500 }),
      withProps('x', {}, 'TimeoutError'),
      new SyntaxError('x'),
    ];
    for (const error of errors) {
      expect(classifyReviewFailure(error).message).toMatch(/^[A-Z].*\.$/);
    }
  });
});
