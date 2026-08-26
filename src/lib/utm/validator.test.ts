import { describe, expect, it } from 'vitest';
import { validateUrl } from './validator';

describe('validateUrl', () => {
  it('rejects an empty value', () => {
    expect(validateUrl('   ')).toMatchObject({
      valid: false,
      error: 'URL is required',
    });
  });

  it('accepts a full https URL', () => {
    const result = validateUrl('https://example.com/page');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('https://example.com/page');
  });

  it('adds a missing protocol', () => {
    const result = validateUrl('example.com/page');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('https://example.com/page');
  });

  it('trims surrounding whitespace', () => {
    expect(validateUrl('  https://example.com  ').valid).toBe(true);
  });

  it('rejects a hostname with no dot', () => {
    expect(validateUrl('justtext')).toMatchObject({
      valid: false,
      error: 'URL must include a valid domain',
    });
  });

  it('allows localhost for local development', () => {
    expect(validateUrl('http://localhost:3000').valid).toBe(true);
  });

  it('keeps existing query strings intact', () => {
    const result = validateUrl('https://example.com/p?a=1&b=2');
    expect(result.normalized).toContain('a=1');
    expect(result.normalized).toContain('b=2');
  });
});
