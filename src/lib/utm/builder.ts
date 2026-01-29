export interface UtmParams {
  source: string;
  medium: string;
  campaign: string;
  id?: string;
  term?: string;
  content?: string;
}

export interface BuildUtmOptions {
  normalize?: boolean; // lowercase conversion
}

export interface GeneratedUrl {
  baseUrl: string;
  params: UtmParams;
  fullUrl: string;
}

/**
 * Builds a complete UTM URL from base URL and parameters
 */
export function buildUtmUrl(
  baseUrl: string,
  params: UtmParams,
  options: BuildUtmOptions = { normalize: true }
): string {
  const url = new URL(baseUrl);

  const normalize = (value: string) =>
    options.normalize ? value.toLowerCase().trim() : value.trim();

  // Required parameters
  url.searchParams.set('utm_source', normalize(params.source));
  url.searchParams.set('utm_medium', normalize(params.medium));
  url.searchParams.set('utm_campaign', normalize(params.campaign));

  // Optional parameters
  if (params.id) {
    url.searchParams.set('utm_id', normalize(params.id));
  }
  if (params.term) {
    url.searchParams.set('utm_term', normalize(params.term));
  }
  if (params.content) {
    url.searchParams.set('utm_content', normalize(params.content));
  }

  return url.toString();
}

/**
 * Extracts UTM parameters from a URL
 */
export function parseUtmUrl(url: string): {
  baseUrl: string;
  params: Partial<UtmParams>;
} {
  const parsed = new URL(url);
  const params: Partial<UtmParams> = {};

  const source = parsed.searchParams.get('utm_source');
  const medium = parsed.searchParams.get('utm_medium');
  const campaign = parsed.searchParams.get('utm_campaign');
  const id = parsed.searchParams.get('utm_id');
  const term = parsed.searchParams.get('utm_term');
  const content = parsed.searchParams.get('utm_content');

  if (source) params.source = source;
  if (medium) params.medium = medium;
  if (campaign) params.campaign = campaign;
  if (id) params.id = id;
  if (term) params.term = term;
  if (content) params.content = content;

  // Remove UTM params to get base URL
  parsed.searchParams.delete('utm_source');
  parsed.searchParams.delete('utm_medium');
  parsed.searchParams.delete('utm_campaign');
  parsed.searchParams.delete('utm_id');
  parsed.searchParams.delete('utm_term');
  parsed.searchParams.delete('utm_content');

  return {
    baseUrl: parsed.toString(),
    params,
  };
}

export interface BulkMatrix {
  baseUrls: string[];
  sources: string[];
  mediums: string[];
  campaigns: string[];
  ids?: string[];
  terms?: string[];
  contents?: string[];
}

/**
 * Generates multiple UTM URLs from a matrix of values (all combinations)
 */
export function generateBulkUrlsMatrix(
  matrix: BulkMatrix,
  options: BuildUtmOptions = { normalize: true }
): GeneratedUrl[] {
  const results: GeneratedUrl[] = [];

  const ids = matrix.ids?.length ? matrix.ids : [undefined];
  const terms = matrix.terms?.length ? matrix.terms : [undefined];
  const contents = matrix.contents?.length ? matrix.contents : [undefined];

  for (const baseUrl of matrix.baseUrls) {
    for (const source of matrix.sources) {
      for (const medium of matrix.mediums) {
        for (const campaign of matrix.campaigns) {
          for (const id of ids) {
            for (const term of terms) {
              for (const content of contents) {
                const params: UtmParams = {
                  source,
                  medium,
                  campaign,
                  id,
                  term,
                  content,
                };

                const fullUrl = buildUtmUrl(baseUrl, params, options);

                results.push({
                  baseUrl,
                  params,
                  fullUrl,
                });
              }
            }
          }
        }
      }
    }
  }

  return results;
}

export interface BulkRow {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  id?: string;
  term?: string;
  content?: string;
}

/**
 * Generates UTM URLs from individual rows (row-by-row mode)
 */
export function generateBulkUrlsRows(
  rows: BulkRow[],
  options: BuildUtmOptions = { normalize: true }
): GeneratedUrl[] {
  return rows.map((row) => {
    const params: UtmParams = {
      source: row.source,
      medium: row.medium,
      campaign: row.campaign,
      id: row.id,
      term: row.term,
      content: row.content,
    };

    const fullUrl = buildUtmUrl(row.baseUrl, params, options);

    return {
      baseUrl: row.baseUrl,
      params,
      fullUrl,
    };
  });
}
