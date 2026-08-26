import { pgTable, text, timestamp, uuid, index } from 'drizzle-orm/pg-core';
import { user } from './auth-schema';

// Better Auth owns these tables. They are re-exported so the Drizzle adapter,
// drizzle-kit and application queries all see one schema.
export * from './auth-schema';

// UTM Links table - stores all generated URLs
export const utmLinks = pgTable(
  'utm_links',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    // Owner. Cloud sync is per account, and deleting an account takes its
    // links with it.
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),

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
  },
  (table) => [
    // Every history query filters by owner and orders by created_at descending.
    index('utm_links_user_created_idx').on(table.userId, table.createdAt.desc()),
  ]
);

// Presets table - stores reusable UTM configurations
export const presets = pgTable(
  'presets',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),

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

    // Timestamps
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('presets_user_idx').on(table.userId)]
);

// Types inferred from schema
export type UtmLink = typeof utmLinks.$inferSelect;
export type NewUtmLink = typeof utmLinks.$inferInsert;
export type Preset = typeof presets.$inferSelect;
export type NewPreset = typeof presets.$inferInsert;
