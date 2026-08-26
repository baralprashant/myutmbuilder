import { z } from 'zod';

/**
 * The sync endpoint accepts arbitrary JSON from the browser, so the payload is
 * validated and bounded before anything reaches the database.
 */

const MAX_ITEMS = 5000;

const isoDate = z
  .string()
  .max(40)
  .refine((value) => !Number.isNaN(new Date(value).getTime()), {
    message: 'Invalid timestamp',
  });

const savedLinkSchema = z.object({
  id: z.uuid(),
  baseUrl: z.string().min(1).max(2048),
  utmSource: z.string().min(1).max(200),
  utmMedium: z.string().min(1).max(200),
  utmCampaign: z.string().min(1).max(200),
  utmId: z.string().max(200).optional(),
  utmTerm: z.string().max(200).optional(),
  utmContent: z.string().max(200).optional(),
  fullUrl: z.string().min(1).max(4096),
  label: z.string().max(100).optional(),
  createdAt: isoDate,
});

const savedPresetSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  defaultSource: z.string().max(200).optional(),
  defaultMedium: z.string().max(200).optional(),
  defaultCampaign: z.string().max(200).optional(),
  defaultId: z.string().max(200).optional(),
  defaultTerm: z.string().max(200).optional(),
  defaultContent: z.string().max(200).optional(),
  createdAt: isoDate,
  updatedAt: isoDate,
});

export const syncPayloadSchema = z.object({
  links: z.array(savedLinkSchema).max(MAX_ITEMS),
  presets: z.array(savedPresetSchema).max(MAX_ITEMS),
});

export type SyncPayloadInput = z.infer<typeof syncPayloadSchema>;
