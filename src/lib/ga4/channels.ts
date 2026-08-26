/**
 * GA4 assigns each session to a default channel group by testing it against an
 * ordered list of rules. A value that matches nothing lands in "Unassigned",
 * which is the single most common UTM mistake: utm_medium=newsletter produces
 * a report where the traffic simply does not appear under Email.
 *
 * Rules transcribed from Google's Default channel group documentation:
 * https://support.google.com/analytics/answer/9756891
 */

export const UNASSIGNED = 'Unassigned';

/** Mediums that mark traffic as paid, for any of the paid channels. */
const PAID_MEDIUM = /^(.*cp.*|ppc|retargeting|paid.*)$/;

const DISPLAY_MEDIUMS = ['display', 'banner', 'expandable', 'interstitial', 'cpm'];
const SOCIAL_MEDIUMS = [
  'social',
  'social-network',
  'social-media',
  'sm',
  'social network',
  'social media',
];
const REFERRAL_MEDIUMS = ['referral', 'app', 'link'];

/**
 * Google matches sources against a list of roughly 800 known sites, which is
 * not published in full. These cover the sources an advertiser realistically
 * types, and anything outside them is reported as unrecognised rather than
 * guessed at.
 */
const SEARCH_SOURCES = ['google', 'bing', 'yahoo', 'duckduckgo', 'baidu', 'yandex', 'ecosia', 'ask'];
const SOCIAL_SOURCES = [
  'facebook', 'instagram', 'twitter', 'x', 'linkedin', 'tiktok',
  'pinterest', 'reddit', 'snapchat', 'threads', 'meta',
];
const VIDEO_SOURCES = ['youtube', 'vimeo', 'dailymotion'];
const SHOPPING_SOURCES = ['amazon', 'ebay', 'etsy', 'shopify', 'walmart'];

/** Common wrong values and the recognised value they should be. */
const SUGGESTIONS: Record<string, string> = {
  newsletter: 'email',
  'e-mail': 'email',
  mail: 'email',
  emails: 'email',
  socialmedia: 'social',
  'social_media': 'social',
  organic_search: 'organic',
  'organic-search': 'organic',
  search: 'organic',
  paidsearch: 'cpc',
  'paid-search': 'cpc',
  ads: 'cpc',
  ad: 'cpc',
  adwords: 'cpc',
  banner_ad: 'banner',
  affiliates: 'affiliate',
  partner: 'referral',
  sms_campaign: 'sms',
};

export interface ChannelClassification {
  /** The GA4 default channel group this will land in. */
  channel: string;
  /** True when the traffic would be reported as Unassigned. */
  unassigned: boolean;
  /** Human-readable explanation, present when something needs attention. */
  warning?: string;
  /** A recognised value to use instead, when one can be inferred. */
  suggestion?: string;
}

function includes(list: string[], value: string): boolean {
  return list.includes(value);
}

/**
 * Works out which GA4 channel a source and medium pair resolves to.
 *
 * Values are compared in lower case, matching how the builder normalizes them.
 */
export function classifyChannel(
  rawSource: string,
  rawMedium: string
): ChannelClassification {
  const source = rawSource.trim().toLowerCase();
  const medium = rawMedium.trim().toLowerCase();

  if (!source || !medium) {
    return {
      channel: UNASSIGNED,
      unassigned: true,
      warning: 'Both utm_source and utm_medium are needed for GA4 to classify traffic.',
    };
  }

  if (source === '(direct)' && (medium === '(not set)' || medium === '(none)')) {
    return { channel: 'Direct', unassigned: false };
  }

  // GA4 evaluates the paid channels before Display, but a paid medium with an
  // unrecognised source does not stop there: evaluation continues down the
  // list. That matters for "cpm", which matches the paid pattern via ".*cp.*"
  // yet belongs to Display.
  const isPaid = PAID_MEDIUM.test(medium);

  if (isPaid) {
    if (includes(SEARCH_SOURCES, source)) return { channel: 'Paid Search', unassigned: false };
    if (includes(SOCIAL_SOURCES, source)) return { channel: 'Paid Social', unassigned: false };
    if (includes(VIDEO_SOURCES, source)) return { channel: 'Paid Video', unassigned: false };
    if (includes(SHOPPING_SOURCES, source)) return { channel: 'Paid Shopping', unassigned: false };
  }

  if (includes(DISPLAY_MEDIUMS, medium)) return { channel: 'Display', unassigned: false };
  if (medium === 'organic') return { channel: 'Organic Search', unassigned: false };
  if (includes(SOCIAL_MEDIUMS, medium)) return { channel: 'Organic Social', unassigned: false };
  if (medium.includes('video')) return { channel: 'Organic Video', unassigned: false };
  if (medium === 'affiliate') return { channel: 'Affiliates', unassigned: false };
  if (includes(REFERRAL_MEDIUMS, medium)) return { channel: 'Referral', unassigned: false };
  if (medium === 'email' || source === 'email') return { channel: 'Email', unassigned: false };
  if (medium === 'audio') return { channel: 'Audio', unassigned: false };
  if (medium === 'sms' || source === 'sms') return { channel: 'SMS', unassigned: false };

  if (
    medium.endsWith('push') ||
    medium.includes('mobile') ||
    medium.includes('notification') ||
    source === 'firebase'
  ) {
    return { channel: 'Mobile Push Notifications', unassigned: false };
  }

  if (isPaid) {
    // A paid medium alone is not enough, which regularly surprises people:
    // cpc with an unrecognised source does not become Paid Search.
    return {
      channel: UNASSIGNED,
      unassigned: true,
      warning: `"${medium}" is a paid medium, but GA4 also needs a source it recognises as a search, social, video or shopping site. "${source}" is not one, so this is likely to be Unassigned.`,
    };
  }

  const suggestion = SUGGESTIONS[medium];

  return {
    channel: UNASSIGNED,
    unassigned: true,
    warning: suggestion
      ? `GA4 does not recognise the medium "${medium}", so this traffic will be Unassigned. Use "${suggestion}" instead.`
      : `GA4 does not recognise the medium "${medium}", so this traffic will be Unassigned.`,
    suggestion,
  };
}
