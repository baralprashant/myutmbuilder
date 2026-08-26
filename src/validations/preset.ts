import { z } from 'zod';

// Optional UTM value for presets (can be empty)
const optionalUtmValueSchema = z
  .string()
  .trim()
  .max(200, 'Value must be less than 200 characters')
  .transform((value) => (value ? value.toLowerCase() : undefined))
  .optional();

// Preset form schema
export const presetFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  defaultSource: optionalUtmValueSchema,
  defaultMedium: optionalUtmValueSchema,
  defaultCampaign: optionalUtmValueSchema,
  defaultId: optionalUtmValueSchema,
  defaultTerm: optionalUtmValueSchema,
  defaultContent: optionalUtmValueSchema,
});

export type PresetFormSchema = z.infer<typeof presetFormSchema>;
