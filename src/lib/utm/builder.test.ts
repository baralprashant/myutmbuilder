import { describe, expect, it } from 'vitest';
import {
  buildUtmUrl,
  countBulkMatrixCombinations,
  generateBulkUrlsMatrix,
  generateBulkUrlsRows,
  parseUtmUrl,
  MAX_BULK_URLS,
} from './builder';

describe('buildUtmUrl', () => {
  it('appends the three required parameters', () => {
    const url = buildUtmUrl('https://example.com/page', {
      source: 'google',
      medium: 'cpc',
      campaign: 'launch',
    });

    expect(url).toBe(
      'https://example.com/page?utm_source=google&utm_medium=cpc&utm_campaign=launch'
    );
  });

  it('lowercases and trims values when normalizing', () => {
    const url = buildUtmUrl('https://example.com', {
      source: '  GOOGLE ',
      medium: 'CPC',
      campaign: 'Summer_Sale',
    });

    expect(url).toContain('utm_source=google');
    expect(url).toContain('utm_medium=cpc');
    expect(url).toContain('utm_campaign=summer_sale');
  });

  it('preserves case when normalization is disabled', () => {
    const url = buildUtmUrl(
      'https://example.com',
      { source: 'Google', medium: 'CPC', campaign: 'Launch' },
      { normalize: false }
    );

    expect(url).toContain('utm_source=Google');
    expect(url).toContain('utm_medium=CPC');
  });

  it('omits optional parameters that are not provided', () => {
    const url = buildUtmUrl('https://example.com', {
      source: 'a',
      medium: 'b',
      campaign: 'c',
    });

    expect(url).not.toContain('utm_id');
    expect(url).not.toContain('utm_term');
    expect(url).not.toContain('utm_content');
  });

  it('includes optional parameters when provided', () => {
    const url = buildUtmUrl('https://example.com', {
      source: 'a',
      medium: 'b',
      campaign: 'c',
      id: 'abc123',
      term: 'running shoes',
      content: 'banner_v1',
    });

    expect(url).toContain('utm_id=abc123');
    expect(url).toContain('utm_term=running+shoes');
    expect(url).toContain('utm_content=banner_v1');
  });

  it('keeps query parameters already present on the base URL', () => {
    const url = buildUtmUrl('https://example.com/page?ref=partner', {
      source: 'a',
      medium: 'b',
      campaign: 'c',
    });

    expect(url).toContain('ref=partner');
    expect(url).toContain('utm_source=a');
  });

  it('overwrites existing utm parameters rather than duplicating them', () => {
    const url = buildUtmUrl('https://example.com?utm_source=old', {
      source: 'new',
      medium: 'b',
      campaign: 'c',
    });

    expect(url).toContain('utm_source=new');
    expect(url).not.toContain('old');
  });

  it('throws on an invalid base URL', () => {
    expect(() =>
      buildUtmUrl('not a url', { source: 'a', medium: 'b', campaign: 'c' })
    ).toThrow();
  });
});

describe('parseUtmUrl', () => {
  it('extracts utm parameters and strips them from the base URL', () => {
    const { baseUrl, params } = parseUtmUrl(
      'https://example.com/p?utm_source=google&utm_medium=cpc&utm_campaign=launch&ref=x'
    );

    expect(params).toEqual({
      source: 'google',
      medium: 'cpc',
      campaign: 'launch',
    });
    expect(baseUrl).toContain('ref=x');
    expect(baseUrl).not.toContain('utm_');
  });

  it('returns an empty params object for an untagged URL', () => {
    const { params } = parseUtmUrl('https://example.com/page');
    expect(params).toEqual({});
  });
});

describe('countBulkMatrixCombinations', () => {
  it('multiplies the required lists', () => {
    expect(
      countBulkMatrixCombinations({
        baseUrls: ['a', 'b'],
        sources: ['s1', 's2', 's3'],
        mediums: ['m1'],
        campaigns: ['c1', 'c2'],
      })
    ).toBe(12);
  });

  it('treats empty optional lists as a single pass', () => {
    expect(
      countBulkMatrixCombinations({
        baseUrls: ['a'],
        sources: ['s'],
        mediums: ['m'],
        campaigns: ['c'],
        ids: [],
        terms: [],
        contents: [],
      })
    ).toBe(1);
  });

  it('multiplies optional lists when they have values', () => {
    expect(
      countBulkMatrixCombinations({
        baseUrls: ['a'],
        sources: ['s'],
        mediums: ['m'],
        campaigns: ['c'],
        ids: ['1', '2'],
        terms: ['t1', 't2', 't3'],
      })
    ).toBe(6);
  });
});

describe('generateBulkUrlsMatrix', () => {
  it('produces every combination', () => {
    const results = generateBulkUrlsMatrix({
      baseUrls: ['https://example.com'],
      sources: ['google', 'facebook'],
      mediums: ['cpc'],
      campaigns: ['a', 'b'],
    });

    expect(results).toHaveLength(4);
    expect(new Set(results.map((r) => r.fullUrl)).size).toBe(4);
  });

  it('throws when the matrix exceeds the limit', () => {
    const oversized = {
      baseUrls: Array.from({ length: 10 }, (_, i) => `https://e.com/${i}`),
      sources: Array.from({ length: 10 }, (_, i) => `s${i}`),
      mediums: Array.from({ length: 10 }, (_, i) => `m${i}`),
      campaigns: Array.from({ length: 2 }, (_, i) => `c${i}`),
    };

    expect(countBulkMatrixCombinations(oversized)).toBeGreaterThan(MAX_BULK_URLS);
    expect(() => generateBulkUrlsMatrix(oversized)).toThrow(RangeError);
  });

  it('allows a matrix exactly at the limit', () => {
    const atLimit = {
      baseUrls: ['https://example.com'],
      sources: Array.from({ length: MAX_BULK_URLS }, (_, i) => `s${i}`),
      mediums: ['m'],
      campaigns: ['c'],
    };

    expect(generateBulkUrlsMatrix(atLimit)).toHaveLength(MAX_BULK_URLS);
  });
});

describe('generateBulkUrlsRows', () => {
  it('builds one URL per row', () => {
    const results = generateBulkUrlsRows([
      { baseUrl: 'https://a.com', source: 's', medium: 'm', campaign: 'c' },
      { baseUrl: 'https://b.com', source: 's', medium: 'm', campaign: 'c' },
    ]);

    expect(results).toHaveLength(2);
    expect(results[0].fullUrl).toContain('a.com');
    expect(results[1].fullUrl).toContain('b.com');
  });

  it('throws above the row limit', () => {
    const rows = Array.from({ length: MAX_BULK_URLS + 1 }, () => ({
      baseUrl: 'https://example.com',
      source: 's',
      medium: 'm',
      campaign: 'c',
    }));

    expect(() => generateBulkUrlsRows(rows)).toThrow(RangeError);
  });
});

describe('buildUtmUrl: ad platform macros', () => {
  it('emits Meta macros as literal braces', () => {
    // URLSearchParams would encode these to %7B%7B..., which no platform
    // substitutes. This is the whole reason the query string is hand-built.
    const url = buildUtmUrl('https://example.com', {
      source: 'facebook',
      medium: 'paid_social',
      campaign: '{{campaign.name}}',
      content: '{{ad.name}}',
    });

    expect(url).toContain('utm_campaign={{campaign.name}}');
    expect(url).toContain('utm_content={{ad.name}}');
    expect(url).not.toContain('%7B');
  });

  it('emits Google ValueTrack macros as literal braces', () => {
    const url = buildUtmUrl('https://example.com', {
      source: 'google',
      medium: 'cpc',
      campaign: 'launch',
      term: '{keyword}',
      id: '{campaignid}',
    });

    expect(url).toContain('utm_term={keyword}');
    expect(url).toContain('utm_id={campaignid}');
  });

  it('preserves the uppercase of TikTok macros', () => {
    // Lowercasing __CAMPAIGN_NAME__ would stop TikTok substituting it.
    const url = buildUtmUrl('https://example.com', {
      source: 'tiktok',
      medium: 'paid_social',
      campaign: '__CAMPAIGN_NAME__',
      content: '__CID_NAME__',
    });

    expect(url).toContain('utm_campaign=__CAMPAIGN_NAME__');
    expect(url).toContain('utm_content=__CID_NAME__');
  });

  it('lowercases text around a macro without touching the macro', () => {
    const url = buildUtmUrl('https://example.com', {
      source: 'facebook',
      medium: 'cpc',
      campaign: 'Q3_{{Campaign.Name}}',
    });

    expect(url).toContain('utm_campaign=q3_{{Campaign.Name}}');
  });

  it('still encodes characters that are not part of a macro', () => {
    const url = buildUtmUrl('https://example.com', {
      source: 'google',
      medium: 'cpc',
      campaign: 'a&b',
    });

    expect(url).toContain('utm_campaign=a%26b');
  });

  it('keeps a fragment after the query string', () => {
    const url = buildUtmUrl('https://example.com/page#section', {
      source: 'a',
      medium: 'b',
      campaign: 'c',
    });

    expect(url).toBe(
      'https://example.com/page?utm_source=a&utm_medium=b&utm_campaign=c#section'
    );
  });

  it('round-trips a macro URL through parseUtmUrl', () => {
    const original = buildUtmUrl('https://example.com/lp', {
      source: 'google',
      medium: 'cpc',
      campaign: '{campaignid}',
    });

    const { params } = parseUtmUrl(original);
    expect(params.campaign).toBe('{campaignid}');
  });
});
