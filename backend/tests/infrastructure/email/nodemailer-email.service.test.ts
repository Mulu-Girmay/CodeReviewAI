import { describe, expect, it } from 'vitest';
import { normalizeGmailAppPassword } from '../../../src/infrastructure/email/nodemailer-email.service.js';

describe('normalizeGmailAppPassword', () => {
  it('removes the spaces used to group Gmail app passwords', () => {
    expect(normalizeGmailAppPassword('abcd efgh ijkl mnop')).toBe('abcdefghijklmnop');
  });

  it('leaves an already normalized app password unchanged', () => {
    expect(normalizeGmailAppPassword('abcdefghijklmnop')).toBe('abcdefghijklmnop');
  });
});
