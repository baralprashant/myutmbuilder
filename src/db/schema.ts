import { pgTable, text, timestamp, uuid, boolean, integer } from 'drizzle-orm/pg-core';

// UTM Links table - stores all generated URLs
export const utmLinks = pgTable('utm_links', {
  id: uuid('id').defaultRandom().primaryKey(),

  // Base URL
  baseUrl: text('base_url').notNull(),

  // UTM Parameters (required)
  utmSource: text('utm_source').notNull(),
  utmMedium: text('utm_medium').notNull(),
  utmCampaign: text('utm_campaign').notNull(),

  // UTM Parameters (optional)
  utmId: text('utm_id'),
  utmTerm: text('utm_term'),
  utmContent: text('utm_content'),

  // Generated full URL
  fullUrl: text('full_url').notNull(),

  // Metadata
  label: text('label'),

  // Timestamps
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Presets table - stores reusable UTM configurations
export const presets = pgTable('presets', {
  id: uuid('id').defaultRandom().primaryKey(),

  // Preset name (required)
  name: text('name').notNull(),
  description: text('description'),

  // UTM defaults (all optional - can be partial templates)
  defaultSource: text('default_source'),
  defaultMedium: text('default_medium'),
  defaultCampaign: text('default_campaign'),
  defaultId: text('default_id'),
  defaultTerm: text('default_term'),
  defaultContent: text('default_content'),

  // Whether to auto-apply lowercase
  autoLowercase: boolean('auto_lowercase').default(true).notNull(),

  // Usage tracking
  usageCount: integer('usage_count').default(0).notNull(),
  lastUsedAt: timestamp('last_used_at'),

  // Timestamps
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Types inferred from schema
export type UtmLink = typeof utmLinks.$inferSelect;
export type NewUtmLink = typeof utmLinks.$inferInsert;
export type Preset = typeof presets.$inferSelect;
export type NewPreset = typeof presets.$inferInsert;
