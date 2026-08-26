/**
 * Ad platforms substitute placeholder tokens in landing page URLs at delivery
 * time. Three syntaxes are in use, and each one needs protecting from the two
 * things that would otherwise destroy it:
 *
 *   1. Percent-encoding. URLSearchParams turns {{campaign.name}} into
 *      %7B%7Bcampaign.name%7D%7D, which no platform substitutes.
 *   2. Case normalization. TikTok's macros are uppercase, so lowercasing
 *      __CAMPAIGN_NAME__ into __campaign_name__ silently breaks it.
 */

/** Meta and LinkedIn-style: {{campaign.name}} */
const DOUBLE_BRACE = /\{\{[A-Za-z0-9_.]+\}\}/;

/** Google Ads ValueTrack: {campaignid} */
const SINGLE_BRACE = /\{[A-Za-z0-9_]+\}/;

/**
 * TikTok: __CAMPAIGN_NAME__
 *
 * The quantifier is lazy on purpose. A greedy one matches across two adjacent
 * macros, so "__CID_NAME____AID_NAME__" would be read as a single token.
 */
const DOUBLE_UNDERSCORE = /__[A-Z][A-Z0-9_]*?__/;

/**
 * Order matters: the double-brace alternative must be tried first, otherwise
 * the single-brace pattern matches the inner half of {{campaign.name}}.
 */
const MACRO_PATTERN = new RegExp(
  `${DOUBLE_BRACE.source}|${SINGLE_BRACE.source}|${DOUBLE_UNDERSCORE.source}`,
  'g'
);

function pattern(): RegExp {
  // A fresh instance each call, since the global flag makes lastIndex stateful.
  return new RegExp(MACRO_PATTERN.source, 'g');
}

/** Every macro token in a value, in order of appearance. */
export function extractMacros(value: string): string[] {
  return value.match(pattern()) ?? [];
}

export function containsMacro(value: string): boolean {
  return pattern().test(value);
}

/**
 * Everything left once macro tokens are removed. Used by validation to check
 * the remaining characters without rejecting the braces a macro needs.
 */
export function stripMacros(value: string): string {
  return value.replace(pattern(), '');
}

/**
 * Lowercases a value while leaving macro tokens exactly as written.
 *
 * Without this, normalization breaks TikTok, whose macros are uppercase.
 */
export function normalizeUtmValue(value: string): string {
  const trimmed = value.trim();
  let result = '';
  let lastIndex = 0;

  for (const match of trimmed.matchAll(pattern())) {
    const index = match.index ?? 0;
    result += trimmed.slice(lastIndex, index).toLowerCase();
    result += match[0];
    lastIndex = index + match[0].length;
  }

  return result + trimmed.slice(lastIndex).toLowerCase();
}

/** How URLSearchParams would encode a single value. */
function encodeLikeSearchParams(value: string): string {
  return new URLSearchParams([['v', value]]).toString().slice(2);
}

/**
 * Encodes a query value normally, then restores any recognised macro token to
 * its literal form so the platform can substitute it.
 *
 * Only recognised tokens are restored, so a stray brace the user typed stays
 * encoded as it should be.
 */
export function encodeValuePreservingMacros(value: string): string {
  const encoded = encodeLikeSearchParams(value);
  let result = encoded;

  for (const macro of extractMacros(value)) {
    result = result.split(encodeLikeSearchParams(macro)).join(macro);
  }

  return result;
}
