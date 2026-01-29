export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalized?: string;
}

/**
 * Validates a URL string and normalizes it
 */
export function validateUrl(input: string): ValidationResult {
  // Trim whitespace
  let url = input.trim();

  if (!url) {
    return { valid: false, error: 'URL is required' };
  }

  // Add protocol if missing
  if (!url.match(/^https?:\/\//i)) {
    url = `https://${url}`;
  }

  // Try URL constructor (modern validation)
  try {
    const parsed = new URL(url);

    // Check for valid TLD (must have at least one dot in hostname)
    if (!parsed.hostname.includes('.')) {
      return { valid: false, error: 'URL must include a valid domain' };
    }

    // Check for localhost (allow for development)
    if (parsed.hostname === 'localhost') {
      return { valid: true, normalized: parsed.href };
    }

    return { valid: true, normalized: parsed.href };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Validates a UTM parameter value
 */
export function validateUtmValue(
  value: string,
  paramName: string,
  required: boolean = false
): ValidationResult {
  const trimmed = value.trim();

  if (!trimmed && required) {
    return { valid: false, error: `${paramName} is required` };
  }

  if (!trimmed) {
    return { valid: true };
  }

  // Check for invalid characters (allow alphanumeric, hyphen, underscore, period)
  if (!/^[\w\-_.]+$/i.test(trimmed)) {
    return {
      valid: false,
      error: `${paramName} can only contain letters, numbers, hyphens, underscores, and periods`,
    };
  }

  // Check length
  if (trimmed.length > 200) {
    return {
      valid: false,
      error: `${paramName} must be less than 200 characters`,
    };
  }

  return { valid: true, normalized: trimmed.toLowerCase() };
}

export interface UtmValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  normalized?: {
    source: string;
    medium: string;
    campaign: string;
    id?: string;
    term?: string;
    content?: string;
  };
}

/**
 * Validates all UTM parameters
 */
export function validateUtmParams(params: {
  source: string;
  medium: string;
  campaign: string;
  id?: string;
  term?: string;
  content?: string;
}): UtmValidationResult {
  const errors: Record<string, string> = {};

  const sourceResult = validateUtmValue(params.source, 'Source', true);
  if (!sourceResult.valid && sourceResult.error) {
    errors.source = sourceResult.error;
  }

  const mediumResult = validateUtmValue(params.medium, 'Medium', true);
  if (!mediumResult.valid && mediumResult.error) {
    errors.medium = mediumResult.error;
  }

  const campaignResult = validateUtmValue(params.campaign, 'Campaign', true);
  if (!campaignResult.valid && campaignResult.error) {
    errors.campaign = campaignResult.error;
  }

  const idResult = validateUtmValue(params.id || '', 'ID', false);
  if (!idResult.valid && idResult.error) {
    errors.id = idResult.error;
  }

  const termResult = validateUtmValue(params.term || '', 'Term', false);
  if (!termResult.valid && termResult.error) {
    errors.term = termResult.error;
  }

  const contentResult = validateUtmValue(params.content || '', 'Content', false);
  if (!contentResult.valid && contentResult.error) {
    errors.content = contentResult.error;
  }

  const valid = Object.keys(errors).length === 0;

  if (valid) {
    return {
      valid: true,
      errors: {},
      normalized: {
        source: sourceResult.normalized!,
        medium: mediumResult.normalized!,
        campaign: campaignResult.normalized!,
        id: idResult.normalized,
        term: termResult.normalized,
        content: contentResult.normalized,
      },
    };
  }

  return { valid: false, errors };
}
