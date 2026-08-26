import { z } from 'zod';
import { validateUrl } from '@/lib/utm/validator';
import { normalizeUtmValue, stripMacros } from '@/lib/utm/macros';

/**
 * URL validation delegates to validateUrl so the live UI feedback and the
 * schema agree on what "normalized" means. They previously disagreed:
 * validateUrl returned parsed.href while this schema returned the raw trimmed
 * string, so base_url and full_url could describe the same link differently.
 */
const urlSchema = z.string().transform((value, ctx) => {
  const result = validateUrl(value);

  if (!result.valid || !result.normalized) {
    ctx.addIssue({
      code: 'custom',
      message: result.error ?? 'Please enter a valid URL',
    });
    return z.NEVER;
  }

  return result.normalized;
});

const CHARSET_MESSAGE =
  'Only letters, numbers, hyphens, underscores, periods, and ad platform macros are allowed';

/**
 * The charset check runs against the value with macro tokens removed, so the
 * braces a macro needs are permitted without opening the field up to arbitrary
 * punctuation. A plain regex rejected every macro outright.
 */
function hasAllowedCharacters(value: string): boolean {
  return /^[\w\-_.]*$/i.test(stripMacros(value));
}

// Trim runs before the charset check. The other order rejects "google " with a
// message about invalid characters, which does not describe the problem.
const utmValueSchema = z
  .string()
  .trim()
  .min(1, 'This field is required')
  .max(200, 'Value must be less than 200 characters')
  .refine(hasAllowedCharacters, CHARSET_MESSAGE)
  .transform(normalizeUtmValue);

const optionalUtmValueSchema = z
  .string()
  .trim()
  .max(200, 'Value must be less than 200 characters')
  .transform((value) => (value ? normalizeUtmValue(value) : undefined))
  .optional();

/**
 * Optional values in matrix mode arrive as non-empty list entries. They share
 * the relaxed charset of optionalUtmValueSchema, because utm_term legitimately
 * holds search phrases containing spaces.
 */
const optionalUtmListValueSchema = z
  .string()
  .trim()
  .min(1, 'Value cannot be empty')
  .max(200, 'Value must be less than 200 characters')
  .transform(normalizeUtmValue);

export const utmFormSchema = z.object({
  baseUrl: urlSchema,
  utmSource: utmValueSchema,
  utmMedium: utmValueSchema,
  utmCampaign: utmValueSchema,
  utmId: optionalUtmValueSchema,
  utmTerm: optionalUtmValueSchema,
  utmContent: optionalUtmValueSchema,
  label: z
    .string()
    .trim()
    .max(100, 'Label must be less than 100 characters')
    .optional(),
});

/** One row of the row-by-row bulk builder. */
export const bulkRowSchema = z.object({
  baseUrl: urlSchema,
  source: utmValueSchema,
  medium: utmValueSchema,
  campaign: utmValueSchema,
  id: optionalUtmValueSchema,
  term: optionalUtmValueSchema,
  content: optionalUtmValueSchema,
});

/** The matrix builder, where every list is expanded into combinations. */
export const bulkMatrixSchema = z.object({
  baseUrls: z.array(urlSchema).min(1, 'At least one URL is required'),
  sources: z.array(utmValueSchema).min(1, 'At least one source is required'),
  mediums: z.array(utmValueSchema).min(1, 'At least one medium is required'),
  campaigns: z.array(utmValueSchema).min(1, 'At least one campaign is required'),
  ids: z.array(optionalUtmListValueSchema).optional(),
  terms: z.array(optionalUtmListValueSchema).optional(),
  contents: z.array(optionalUtmListValueSchema).optional(),
});
