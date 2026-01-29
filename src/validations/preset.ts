import { z } from 'zod';

// Optional UTM value for presets (can be empty)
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

// Preset form schema
export const presetFormSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .or(z.literal('')),
  defaultSource: optionalUtmValueSchema,
  defaultMedium: optionalUtmValueSchema,
  defaultCampaign: optionalUtmValueSchema,
  defaultId: optionalUtmValueSchema,
  defaultTerm: optionalUtmValueSchema,
  defaultContent: optionalUtmValueSchema,
  autoLowercase: z.boolean().default(true),
});

export type PresetFormSchema = z.infer<typeof presetFormSchema>;
