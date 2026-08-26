import { describe, expect, it } from 'vitest';
import { classifyChannel, UNASSIGNED } from './channels';

describe('classifyChannel: recognised channels', () => {
  it.each([
    ['google', 'cpc', 'Paid Search'],
    ['bing', 'ppc', 'Paid Search'],
    ['facebook', 'paid_social', 'Paid Social'],
    ['tiktok', 'cpc', 'Paid Social'],
    ['youtube', 'cpc', 'Paid Video'],
    ['amazon', 'cpc', 'Paid Shopping'],
    ['anysite', 'display', 'Display'],
    ['anysite', 'banner', 'Display'],
    ['anysite', 'cpm', 'Display'],
    ['google', 'organic', 'Organic Search'],
    ['facebook', 'social', 'Organic Social'],
    ['facebook', 'social-media', 'Organic Social'],
    ['facebook', 'sm', 'Organic Social'],
    ['youtube', 'video', 'Organic Video'],
    ['partner', 'affiliate', 'Affiliates'],
    ['somesite', 'referral', 'Referral'],
    ['somesite', 'link', 'Referral'],
    ['mailchimp', 'email', 'Email'],
    ['spotify', 'audio', 'Audio'],
    ['twilio', 'sms', 'SMS'],
    ['app', 'push', 'Mobile Push Notifications'],
  ])('%s / %s maps to %s', (source, medium, expected) => {
    const result = classifyChannel(source, medium);
    expect(result.channel).toBe(expected);
    expect(result.unassigned).toBe(false);
  });

  it('treats (direct) with (none) as Direct', () => {
    expect(classifyChannel('(direct)', '(none)').channel).toBe('Direct');
  });

  it('is case insensitive', () => {
    expect(classifyChannel('GOOGLE', 'CPC').channel).toBe('Paid Search');
  });

  it('ignores surrounding whitespace', () => {
    expect(classifyChannel('  google  ', ' organic ').channel).toBe(
      'Organic Search'
    );
  });
});

describe('classifyChannel: the Unassigned trap', () => {
  it('flags newsletter and suggests email', () => {
    const result = classifyChannel('mailchimp', 'newsletter');

    expect(result.channel).toBe(UNASSIGNED);
    expect(result.unassigned).toBe(true);
    expect(result.suggestion).toBe('email');
    expect(result.warning).toContain('email');
  });

  it.each([
    ['socialmedia', 'social'],
    ['e-mail', 'email'],
    ['adwords', 'cpc'],
    ['affiliates', 'affiliate'],
    ['organic-search', 'organic'],
  ])('suggests a replacement for %s', (medium, expected) => {
    expect(classifyChannel('somesite', medium).suggestion).toBe(expected);
  });

  it('flags an unknown medium with no suggestion', () => {
    const result = classifyChannel('somesite', 'qrcode');

    expect(result.unassigned).toBe(true);
    expect(result.suggestion).toBeUndefined();
    expect(result.warning).toContain('qrcode');
  });

  it('warns that a paid medium needs a recognised source', () => {
    // The subtle one: cpc alone does not produce Paid Search.
    const result = classifyChannel('mybrand', 'cpc');

    expect(result.channel).toBe(UNASSIGNED);
    expect(result.warning).toContain('mybrand');
    expect(result.warning).toContain('paid medium');
  });

  it('requires both source and medium', () => {
    expect(classifyChannel('', 'cpc').unassigned).toBe(true);
    expect(classifyChannel('google', '').unassigned).toBe(true);
  });
});

describe('classifyChannel: paid medium patterns', () => {
  it.each(['cpc', 'ppc', 'cpv', 'cpa', 'paid', 'paid_social', 'retargeting'])(
    'treats %s as paid when the source is recognised',
    (medium) => {
      expect(classifyChannel('google', medium).channel).toContain('Paid');
    }
  );
});
