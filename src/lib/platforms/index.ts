import type { Platform, PlatformId } from './types';

export type { Platform, PlatformId, PlatformMacro } from './types';

/**
 * Macro tables transcribed from each platform's own documentation. Ad
 * platforms rename these (LinkedIn did in late 2025), so each entry carries a
 * docs link for re-checking.
 */

const meta: Platform = {
  id: 'meta',
  name: 'Meta Ads',
  inlineMacros: true,
  docsUrl: 'https://www.facebook.com/business/help/2360940870872492',
  macros: [
    { token: '{{campaign.name}}', label: 'Campaign name', description: 'Name at publish time' },
    { token: '{{campaign.id}}', label: 'Campaign ID', description: 'Numeric campaign ID' },
    { token: '{{adset.name}}', label: 'Ad set name', description: 'Name at publish time' },
    { token: '{{adset.id}}', label: 'Ad set ID', description: 'Numeric ad set ID' },
    { token: '{{ad.name}}', label: 'Ad name', description: 'Name at publish time' },
    { token: '{{ad.id}}', label: 'Ad ID', description: 'Numeric ad ID' },
    { token: '{{site_source_name}}', label: 'Site source', description: 'fb, ig, msg or an' },
    { token: '{{placement}}', label: 'Placement', description: 'Where the ad was shown' },
  ],
  defaults: {
    source: 'facebook',
    medium: 'paid_social',
    campaign: '{{campaign.name}}',
    content: '{{ad.name}}',
    id: '{{campaign.id}}',
  },
  notes: [
    {
      severity: 'warning',
      message:
        'Advantage+ Shopping campaigns can return an empty string for {{placement}} and {{site_source_name}}. Use a static utm_source such as "facebook" there.',
    },
    {
      severity: 'info',
      message:
        'Name macros resolve to the name at publish time, so renaming a campaign later does not change the tracked value.',
    },
  ],
};

const google: Platform = {
  id: 'google',
  name: 'Google Ads',
  inlineMacros: true,
  docsUrl: 'https://support.google.com/google-ads/answer/6305348',
  macros: [
    { token: '{campaignid}', label: 'Campaign ID', description: 'Numeric campaign ID' },
    { token: '{adgroupid}', label: 'Ad group ID', description: 'Numeric ad group ID' },
    { token: '{creative}', label: 'Creative ID', description: 'Unique ID of the ad' },
    { token: '{keyword}', label: 'Keyword', description: 'Matched keyword on Search' },
    { token: '{matchtype}', label: 'Match type', description: 'e, p, b or a' },
    { token: '{device}', label: 'Device', description: 'm mobile, t tablet, c computer' },
    { token: '{network}', label: 'Network', description: 'g search, s partners, d display, ytv YouTube' },
    { token: '{placement}', label: 'Placement', description: 'Content site of the click' },
    { token: '{targetid}', label: 'Target ID', description: 'Keyword, DSA or remarketing target' },
    { token: '{loc_physical_ms}', label: 'Physical location', description: 'Location ID of the click' },
    { token: '{loc_interest_ms}', label: 'Location of interest', description: 'Location that triggered the ad' },
    { token: '{gclid}', label: 'Google click ID', description: 'Click identifier' },
    { token: '{random}', label: 'Random number', description: 'Random 64-bit integer' },
  ],
  defaults: {
    source: 'google',
    medium: 'cpc',
    id: '{campaignid}',
    term: '{keyword}',
    content: '{creative}',
  },
  notes: [
    {
      severity: 'info',
      message:
        'Auto-tagging adds gclid independently of UTMs. Keep both unless your analytics setup specifically requires otherwise.',
    },
  ],
};

const tiktok: Platform = {
  id: 'tiktok',
  name: 'TikTok Ads',
  inlineMacros: true,
  docsUrl:
    'https://ads.tiktok.com/help/article/track-offsite-web-events-with-utm-parameters',
  macros: [
    { token: '__CAMPAIGN_NAME__', label: 'Campaign name', description: 'Name of the campaign' },
    { token: '__CAMPAIGN_ID__', label: 'Campaign ID', description: 'Numeric campaign ID' },
    { token: '__AID_NAME__', label: 'Ad group name', description: 'Name of the ad group' },
    { token: '__AID__', label: 'Ad group ID', description: 'Numeric ad group ID' },
    { token: '__CID_NAME__', label: 'Creative name', description: 'Name of the creative' },
    { token: '__CID__', label: 'Creative ID', description: 'Numeric creative ID' },
    { token: '__ADID_V2_NAME__', label: 'Ad name (Smart+)', description: 'Upgraded Smart+ campaigns only' },
    { token: '__ADID_V2__', label: 'Ad ID (Smart+)', description: 'Upgraded Smart+ campaigns only' },
    { token: '__PLACEMENT__', label: 'Placement', description: 'TikTok or Pangle' },
  ],
  defaults: {
    source: 'tiktok',
    medium: 'paid_social',
    campaign: '__CAMPAIGN_NAME__',
    content: '__CID_NAME__',
    term: '__AID_NAME__',
  },
  notes: [
    {
      severity: 'warning',
      message:
        'TikTok macros are uppercase and must stay uppercase. This builder preserves their case while still lowercasing the rest of the value.',
    },
    {
      severity: 'info',
      message:
        'The Smart+ macros resolve only on upgraded Smart+ campaigns and stay empty elsewhere.',
    },
  ],
};

const linkedin: Platform = {
  id: 'linkedin',
  name: 'LinkedIn Ads',
  inlineMacros: false,
  docsUrl:
    'https://learn.microsoft.com/en-us/linkedin/marketing/integrations/ads-reporting/dynamic-utm-tracking',
  macros: [
    { token: 'CAMPAIGN_NAME', label: 'Campaign name', description: 'Dynamic value' },
    { token: 'CAMPAIGN_ID', label: 'Campaign ID', description: 'Dynamic value' },
    { token: 'CAMPAIGN_GROUP_NAME', label: 'Campaign group name', description: 'Dynamic value' },
    { token: 'CAMPAIGN_GROUP_ID', label: 'Campaign group ID', description: 'Dynamic value' },
    { token: 'CREATIVE_NAME', label: 'Creative name', description: 'Available from version 202606' },
    { token: 'CREATIVE_ID', label: 'Creative ID', description: 'Dynamic value' },
    { token: 'ACCOUNT_NAME', label: 'Account name', description: 'Dynamic value' },
    { token: 'ACCOUNT_ID', label: 'Account ID', description: 'Dynamic value' },
  ],
  defaults: {
    source: 'linkedin',
    medium: 'paid_social',
  },
  notes: [
    {
      severity: 'warning',
      message:
        'LinkedIn does not substitute macros typed into a URL. Set your static UTMs here, then map the dynamic ones in Campaign Manager tracking parameters, for example utm_campaign to CAMPAIGN_NAME.',
    },
    {
      severity: 'info',
      message:
        'Dynamic UTM parameters are not supported on Conversation Ads, Message Ads, Thought Leader Ads or boosted posts.',
    },
  ],
};

export const PLATFORMS: Platform[] = [meta, google, tiktok, linkedin];

export function getPlatform(id: PlatformId): Platform {
  const platform = PLATFORMS.find((candidate) => candidate.id === id);
  if (!platform) throw new Error(`Unknown platform: ${id}`);
  return platform;
}
