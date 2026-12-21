import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../../src/app.js';

// Without a token the request is rejected with 401. Reaching that point proves the JSON
// parser accepted the body; a 413 would mean the parser rejected it first.
const post = (sourceCode: string) =>
  request(app)
    .post('/api/reviews')
    .set('Content-Type', 'application/json')
    .send(JSON.stringify({ inputType: 'PASTE', programmingLanguage: 'JAVASCRIPT', sourceCode }));

describe('review request body limit', () => {
  it('accepts a legal 1 MiB source whose JSON-escaped form is over 2 MB', async () => {
    const oneMiB = '"\n'.repeat(512 * 1024); // 1,048,576 bytes -> about 2.1 MB once escaped

    const response = await post(oneMiB);

    expect(response.status).toBe(401);
  });

  it('still rejects an absurdly large body with 413', async () => {
    const response = await post('x'.repeat(8 * 1024 * 1024));

    expect(response.status).toBe(413);
  });
});
