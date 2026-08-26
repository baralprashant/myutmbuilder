import { describe, expect, it } from 'vitest';
import { generateCsv, generateBulkCsv } from './export';
import type { SavedLink } from '@/lib/storage/types';

function makeLink(overrides: Partial<SavedLink> = {}): SavedLink {
  return {
    id: 'id-1',
    baseUrl: 'https://example.com',
    utmSource: 'google',
    utmMedium: 'cpc',
    utmCampaign: 'launch',
    utmId: undefined,
    utmTerm: undefined,
    utmContent: undefined,
    fullUrl: 'https://example.com?utm_source=google',
    label: undefined,
    createdAt: '2026-01-15T10:30:00.000Z',
    ...overrides,
  };
}

describe('generateCsv', () => {
  it('writes a header row followed by one row per link', () => {
    const csv = generateCsv([makeLink()]);
    const lines = csv.split('\n');

    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('Full URL');
    expect(lines[1]).toContain('google');
  });

  it('can omit the header row', () => {
    const csv = generateCsv([makeLink()], { includeHeaders: false });
    expect(csv.split('\n')).toHaveLength(1);
  });

  it('renders null optional fields as empty cells', () => {
    const csv = generateCsv([makeLink()], { includeHeaders: false });
    expect(csv).toContain(',,,');
  });

  it('quotes values containing a comma', () => {
    const csv = generateCsv([makeLink({ label: 'spring, summer' })], {
      includeHeaders: false,
    });
    expect(csv).toContain('"spring, summer"');
  });

  it('escapes embedded double quotes by doubling them', () => {
    const csv = generateCsv([makeLink({ label: 'the "big" one' })], {
      includeHeaders: false,
    });
    expect(csv).toContain('"the ""big"" one"');
  });

  it('quotes values containing a newline', () => {
    const csv = generateCsv([makeLink({ label: 'line1\nline2' })], {
      includeHeaders: false,
    });
    expect(csv).toContain('"line1\nline2"');
  });

  it('neutralises a leading = so spreadsheets do not execute it', () => {
    const csv = generateCsv([makeLink({ label: '=HYPERLINK("http://evil","x")' })], {
      includeHeaders: false,
    });
    expect(csv).toContain("'=HYPERLINK");
  });

  it('neutralises leading +, - and @ as well', () => {
    for (const prefix of ['+', '-', '@']) {
      const csv = generateCsv([makeLink({ label: `${prefix}cmd` })], {
        includeHeaders: false,
      });
      expect(csv).toContain(`'${prefix}cmd`);
    }
  });

  it('quotes a value containing a carriage return', () => {
    const csv = generateCsv([makeLink({ label: 'a\rb' })], {
      includeHeaders: false,
    });
    expect(csv).toContain('"');
  });

  it('writes the timestamp in ISO form', () => {
    const csv = generateCsv([makeLink()], { includeHeaders: false });
    expect(csv).toContain('2026-01-15T10:30:00.000Z');
  });
});

describe('generateBulkCsv', () => {
  it('includes a header and one row per generated URL', () => {
    const csv = generateBulkCsv([
      {
        baseUrl: 'https://example.com',
        params: { source: 'google', medium: 'cpc', campaign: 'launch' },
        fullUrl: 'https://example.com?utm_source=google',
      },
    ]);

    const lines = csv.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('Full URL');
    expect(lines[1]).toContain('launch');
  });

  it('leaves optional params blank when absent', () => {
    const csv = generateBulkCsv([
      {
        baseUrl: 'https://example.com',
        params: { source: 's', medium: 'm', campaign: 'c' },
        fullUrl: 'https://example.com',
      },
    ]);

    expect(csv.split('\n')[1].endsWith(',,,')).toBe(true);
  });
});
