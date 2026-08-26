import { describe, expect, it } from 'vitest';
import { syncPayloadSchema } from './sync';

const link = {
  id: '11111111-1111-4111-8111-111111111111',
  baseUrl: 'https://example.com',
  utmSource: 'facebook',
  utmMedium: 'paid_social',
  utmCampaign: '{{campaign.name}}',
  fullUrl: 'https://example.com?utm_source=facebook',
  createdAt: '2026-08-25T00:00:00.000Z',
};

const preset = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Meta default',
  createdAt: '2026-08-25T00:00:00.000Z',
  updatedAt: '2026-08-25T00:00:00.000Z',
};

describe('syncPayloadSchema', () => {
  it('accepts an empty payload', () => {
    expect(syncPayloadSchema.safeParse({ links: [], presets: [] }).success).toBe(
      true
    );
  });

  it('accepts a well formed payload', () => {
    expect(
      syncPayloadSchema.safeParse({ links: [link], presets: [preset] }).success
    ).toBe(true);
  });

  it('keeps ad platform macros intact', () => {
    // Sync must not mangle the thing the whole product exists for.
    const result = syncPayloadSchema.safeParse({ links: [link], presets: [] });
    if (result.success) {
      expect(result.data.links[0].utmCampaign).toBe('{{campaign.name}}');
    }
  });

  it('rejects an id that is not a uuid', () => {
    // Row identity comes from the client, so a non-uuid must never reach the
    // database and hit a type error at the driver.
    expect(
      syncPayloadSchema.safeParse({
        links: [{ ...link, id: 'not-a-uuid' }],
        presets: [],
      }).success
    ).toBe(false);
  });

  it('rejects a missing required field', () => {
    const withoutSource: Record<string, unknown> = { ...link };
    delete withoutSource.utmSource;

    expect(
      syncPayloadSchema.safeParse({ links: [withoutSource], presets: [] }).success
    ).toBe(false);
  });

  it('rejects an unparseable timestamp', () => {
    expect(
      syncPayloadSchema.safeParse({
        links: [{ ...link, createdAt: 'yesterday' }],
        presets: [],
      }).success
    ).toBe(false);
  });

  it('rejects an oversized field', () => {
    expect(
      syncPayloadSchema.safeParse({
        links: [{ ...link, utmSource: 'x'.repeat(201) }],
        presets: [],
      }).success
    ).toBe(false);
  });

  it('bounds the number of items so one request cannot be unbounded', () => {
    const many = Array.from({ length: 5001 }, (_, index) => ({
      ...link,
      id: `11111111-1111-4111-8111-${String(index).padStart(12, '0')}`,
    }));

    expect(syncPayloadSchema.safeParse({ links: many, presets: [] }).success).toBe(
      false
    );
  });

  it('rejects a payload that is not an object', () => {
    expect(syncPayloadSchema.safeParse('nope').success).toBe(false);
    expect(syncPayloadSchema.safeParse(null).success).toBe(false);
  });

  it('rejects arrays of the wrong shape', () => {
    expect(
      syncPayloadSchema.safeParse({ links: 'not-an-array', presets: [] }).success
    ).toBe(false);
  });
});
