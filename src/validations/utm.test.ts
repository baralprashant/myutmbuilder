import { describe, expect, it } from 'vitest';
import { bulkMatrixSchema, bulkRowSchema, utmFormSchema } from './utm';
import { validateUrl } from '@/lib/utm/validator';

const base = {
  baseUrl: 'https://example.com',
  utmSource: 'google',
  utmMedium: 'cpc',
  utmCampaign: 'launch',
};

describe('utmFormSchema', () => {
  it('accepts a minimal valid form', () => {
    expect(utmFormSchema.safeParse(base).success).toBe(true);
  });

  it('accepts a trailing space instead of reporting a charset error', () => {
    // Trim used to run after the regex, so "google " failed with a message
    // about invalid characters, which did not describe the problem.
    const result = utmFormSchema.safeParse({ ...base, utmSource: 'google ' });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.utmSource).toBe('google');
  });

  it('still rejects genuinely invalid characters', () => {
    const result = utmFormSchema.safeParse({ ...base, utmSource: 'goo gle' });
    expect(result.success).toBe(false);
  });

  it('lowercases required values', () => {
    const result = utmFormSchema.safeParse({ ...base, utmCampaign: 'Summer_Sale' });
    if (result.success) expect(result.data.utmCampaign).toBe('summer_sale');
  });

  it('normalizes the URL exactly as validateUrl does', () => {
    // These two disagreed before, so base_url and full_url could describe the
    // same link differently.
    const input = 'Example.COM/page';
    const result = utmFormSchema.safeParse({ ...base, baseUrl: input });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.baseUrl).toBe(validateUrl(input).normalized);
    }
  });

  it('adds a missing protocol', () => {
    const result = utmFormSchema.safeParse({ ...base, baseUrl: 'example.com' });
    if (result.success) expect(result.data.baseUrl).toMatch(/^https:\/\//);
  });

  it('rejects a hostname with no dot', () => {
    expect(
      utmFormSchema.safeParse({ ...base, baseUrl: 'notadomain' }).success
    ).toBe(false);
  });

  it('turns a blank optional value into undefined', () => {
    const result = utmFormSchema.safeParse({ ...base, utmTerm: '   ' });
    if (result.success) expect(result.data.utmTerm).toBeUndefined();
  });

  it('rejects a required value that is only whitespace', () => {
    expect(utmFormSchema.safeParse({ ...base, utmSource: '   ' }).success).toBe(
      false
    );
  });
});

describe('bulkRowSchema', () => {
  it('accepts a valid row', () => {
    expect(
      bulkRowSchema.safeParse({
        baseUrl: 'https://example.com',
        source: 'google',
        medium: 'cpc',
        campaign: 'launch',
      }).success
    ).toBe(true);
  });

  it('rejects a row with a bad URL', () => {
    expect(
      bulkRowSchema.safeParse({
        baseUrl: 'nope',
        source: 'google',
        medium: 'cpc',
        campaign: 'launch',
      }).success
    ).toBe(false);
  });
});

describe('bulkMatrixSchema', () => {
  it('accepts populated lists', () => {
    expect(
      bulkMatrixSchema.safeParse({
        baseUrls: ['https://example.com'],
        sources: ['google'],
        mediums: ['cpc'],
        campaigns: ['launch'],
      }).success
    ).toBe(true);
  });

  it('rejects an empty required list', () => {
    const result = bulkMatrixSchema.safeParse({
      baseUrls: [],
      sources: ['google'],
      mediums: ['cpc'],
      campaigns: ['launch'],
    });

    expect(result.success).toBe(false);
  });

  it('reports which list an invalid entry came from', () => {
    const result = bulkMatrixSchema.safeParse({
      baseUrls: ['https://example.com'],
      sources: ['google', 'bad source'],
      mediums: ['cpc'],
      campaigns: ['launch'],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path[0]).toBe('sources');
      expect(result.error.issues[0].path[1]).toBe(1);
    }
  });
});

describe('optional value consistency across builders', () => {
  const term = 'running shoes';

  it('accepts a spaced utm_term in the single builder', () => {
    const result = utmFormSchema.safeParse({ ...base, utmTerm: term });
    expect(result.success).toBe(true);
  });

  it('accepts a spaced utm_term in row mode', () => {
    const result = bulkRowSchema.safeParse({
      baseUrl: 'https://example.com',
      source: 'google',
      medium: 'cpc',
      campaign: 'launch',
      term,
    });
    expect(result.success).toBe(true);
  });

  it('accepts a spaced utm_term in matrix mode', () => {
    // All three builders must agree, or a value accepted in one place is
    // rejected in another.
    const result = bulkMatrixSchema.safeParse({
      baseUrls: ['https://example.com'],
      sources: ['google'],
      mediums: ['cpc'],
      campaigns: ['launch'],
      terms: [term],
    });
    expect(result.success).toBe(true);
  });

  it('still rejects a spaced utm_source everywhere', () => {
    expect(utmFormSchema.safeParse({ ...base, utmSource: 'goo gle' }).success).toBe(false);
    expect(
      bulkMatrixSchema.safeParse({
        baseUrls: ['https://example.com'],
        sources: ['goo gle'],
        mediums: ['cpc'],
        campaigns: ['launch'],
      }).success
    ).toBe(false);
  });
});
