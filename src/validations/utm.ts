import { z } from 'zod';

// URL validation schema
const urlSchema = z
  .string()
  .min(1, 'URL is required')
  .transform((val) => {
    const trimmed = val.trim();
    if (!trimmed.match(/^https?:\/\//i)) {
      return `https://${trimmed}`;
    }
    return trimmed;
  })
  .refine(
    (val) => {
      try {
        const url = new URL(val);
        return url.hostname.includes('.') || url.hostname === 'localhost';
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid URL' }
  );

// UTM value validation (required)
const utmValueSchema = z
  .string()
  .min(1, 'This field is required')
  .max(200, 'Value must be less than 200 characters')
  .regex(
    /^[\w\-_.]+$/i,
    'Only letters, numbers, hyphens, underscores, and periods are allowed'
  )
  .transform((val) => val.trim().toLowerCase());

// UTM value validation (optional)
const optionalUtmValueSchema = z
  .string()
  .max(200, 'Value must be less than 200 characters')
  .transform((val) => {
    const trimmed = val?.trim();
    if (!trimmed) return undefined;
    return trimmed.toLowerCase();
  })
  .optional()
  .or(z.literal(''));

// Main UTM form schema
export const utmFormSchema = z.object({
  baseUrl: urlSchema,
  utmSource: utmValueSchema,
  utmMedium: utmValueSchema,
  utmCampaign: utmValueSchema,
  utmId: optionalUtmValueSchema,
  utmTerm: optionalUtmValueSchema,
  utmContent: optionalUtmValueSchema,
  label: z.string().max(100, 'Label must be less than 100 characters').optional(),
});

export type UtmFormSchema = z.infer<typeof utmFormSchema>;

// Bulk row schema (for row-by-row mode)
export const bulkRowSchema = z.object({
  baseUrl: urlSchema,
  source: utmValueSchema,
  medium: utmValueSchema,
  campaign: utmValueSchema,
  id: optionalUtmValueSchema,
  term: optionalUtmValueSchema,
  content: optionalUtmValueSchema,
});

export type BulkRowSchema = z.infer<typeof bulkRowSchema>;

// Bulk matrix schema (for matrix mode)
export const bulkMatrixSchema = z.object({
  baseUrls: z.array(urlSchema).min(1, 'At least one URL is required'),
  sources: z.array(utmValueSchema).min(1, 'At least one source is required'),
  mediums: z.array(utmValueSchema).min(1, 'At least one medium is required'),
  campaigns: z.array(utmValueSchema).min(1, 'At least one campaign is required'),
  ids: z.array(z.string().transform((v) => v.trim().toLowerCase())).optional(),
  terms: z.array(z.string().transform((v) => v.trim().toLowerCase())).optional(),
  contents: z.array(z.string().transform((v) => v.trim().toLowerCase())).optional(),
});

export type BulkMatrixSchema = z.infer<typeof bulkMatrixSchema>;
