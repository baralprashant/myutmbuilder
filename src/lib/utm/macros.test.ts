import { describe, expect, it } from 'vitest';
import {
  containsMacro,
  encodeValuePreservingMacros,
  extractMacros,
  normalizeUtmValue,
  stripMacros,
} from './macros';

describe('extractMacros', () => {
  it('finds Meta double-brace macros', () => {
    expect(extractMacros('{{campaign.name}}')).toEqual(['{{campaign.name}}']);
  });

  it('finds Google ValueTrack single-brace macros', () => {
    expect(extractMacros('{campaignid}')).toEqual(['{campaignid}']);
  });

  it('finds TikTok double-underscore macros', () => {
    expect(extractMacros('__CAMPAIGN_NAME__')).toEqual(['__CAMPAIGN_NAME__']);
  });

  it('prefers the double-brace form over its single-brace inner half', () => {
    // Matching {campaign.name} inside {{campaign.name}} would corrupt the token.
    expect(extractMacros('{{ad.name}}')).toEqual(['{{ad.name}}']);
  });

  it('finds several macros in one value', () => {
    expect(extractMacros('{{campaign.name}}_{{ad.id}}')).toEqual([
      '{{campaign.name}}',
      '{{ad.id}}',
    ]);
  });

  it('returns nothing for a plain value', () => {
    expect(extractMacros('summer_sale')).toEqual([]);
  });

  it('ignores a lowercase double-underscore token', () => {
    // TikTok macros are uppercase; a lowercase word is ordinary text.
    expect(extractMacros('__not_a_macro__')).toEqual([]);
  });
});

describe('containsMacro', () => {
  it.each([
    ['{{campaign.name}}', true],
    ['{keyword}', true],
    ['__AID_NAME__', true],
    ['plain_value', false],
    ['', false],
  ])('%s -> %s', (value, expected) => {
    expect(containsMacro(value)).toBe(expected);
  });

  it('is not affected by the previous call', () => {
    // A shared global regex would alternate results via lastIndex.
    expect(containsMacro('{{ad.id}}')).toBe(true);
    expect(containsMacro('{{ad.id}}')).toBe(true);
  });
});

describe('stripMacros', () => {
  it('leaves only the surrounding text', () => {
    expect(stripMacros('pre_{{ad.name}}_post')).toBe('pre__post');
  });
});

describe('normalizeUtmValue', () => {
  it('lowercases ordinary text', () => {
    expect(normalizeUtmValue('  Summer_SALE ')).toBe('summer_sale');
  });

  it('preserves the case of TikTok macros', () => {
    // Lowercasing this would stop TikTok substituting it.
    expect(normalizeUtmValue('__CAMPAIGN_NAME__')).toBe('__CAMPAIGN_NAME__');
  });

  it('preserves Meta macros verbatim', () => {
    expect(normalizeUtmValue('{{Campaign.Name}}')).toBe('{{Campaign.Name}}');
  });

  it('lowercases around a macro without touching it', () => {
    expect(normalizeUtmValue('Q3_{{Ad.Name}}_LAUNCH')).toBe(
      'q3_{{Ad.Name}}_launch'
    );
  });

  it('handles several macros in one value', () => {
    expect(normalizeUtmValue('A__CID_NAME__B__AID_NAME__C')).toBe(
      'a__CID_NAME__b__AID_NAME__c'
    );
  });
});

describe('encodeValuePreservingMacros', () => {
  it('leaves Meta macro braces literal', () => {
    expect(encodeValuePreservingMacros('{{campaign.name}}')).toBe(
      '{{campaign.name}}'
    );
  });

  it('leaves Google macro braces literal', () => {
    expect(encodeValuePreservingMacros('{campaignid}')).toBe('{campaignid}');
  });

  it('leaves TikTok macros untouched', () => {
    expect(encodeValuePreservingMacros('__CAMPAIGN_NAME__')).toBe(
      '__CAMPAIGN_NAME__'
    );
  });

  it('still encodes ordinary special characters', () => {
    expect(encodeValuePreservingMacros('a b&c')).toBe('a+b%26c');
  });

  it('encodes a stray brace that is not part of a macro', () => {
    // Only recognised tokens are restored.
    expect(encodeValuePreservingMacros('{')).toBe('%7B');
  });

  it('mixes literal macros with encoded text', () => {
    expect(encodeValuePreservingMacros('a&b_{{ad.id}}')).toBe('a%26b_{{ad.id}}');
  });
});
