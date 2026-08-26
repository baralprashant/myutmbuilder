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

    // localhost has no dot, so it must be allowed before the domain check
    // below. This matches the rule used by the Zod schema in validations/utm.
    if (parsed.hostname === 'localhost') {
      return { valid: true, normalized: parsed.href };
    }

    // Check for valid TLD (must have at least one dot in hostname)
    if (!parsed.hostname.includes('.')) {
      return { valid: false, error: 'URL must include a valid domain' };
    }

    return { valid: true, normalized: parsed.href };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}
