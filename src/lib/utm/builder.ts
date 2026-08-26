import {
  encodeValuePreservingMacros,
  normalizeUtmValue,
} from './macros';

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
 * Builds a complete UTM URL from base URL and parameters.
 *
 * The query string is assembled by hand rather than through
 * URLSearchParams.toString() so that ad platform macros survive as literal
 * text. Everything else is encoded exactly as URLSearchParams would.
 */
export function buildUtmUrl(
  baseUrl: string,
  params: UtmParams,
  options: BuildUtmOptions = { normalize: true }
): string {
  const url = new URL(baseUrl);

  const normalize = (value: string) =>
    options.normalize ? normalizeUtmValue(value) : value.trim();

  const utmEntries: Array<[string, string]> = [
    ['utm_source', normalize(params.source)],
    ['utm_medium', normalize(params.medium)],
    ['utm_campaign', normalize(params.campaign)],
  ];

  if (params.id) utmEntries.push(['utm_id', normalize(params.id)]);
  if (params.term) utmEntries.push(['utm_term', normalize(params.term)]);
  if (params.content) utmEntries.push(['utm_content', normalize(params.content)]);

  // Existing query parameters are preserved, but a utm_* key already present
  // on the base URL is replaced rather than duplicated.
  const utmKeys = new Set(utmEntries.map(([key]) => key));
  const preserved = [...url.searchParams.entries()].filter(
    ([key]) => !utmKeys.has(key)
  );

  const query = [...preserved, ...utmEntries]
    .map(
      ([key, value]) =>
        `${encodeValuePreservingMacros(key)}=${encodeValuePreservingMacros(value)}`
    )
    .join('&');

  // The fragment must stay last, so it is detached before the query is built.
  const fragment = url.hash;
  url.search = '';
  url.hash = '';

  return `${url.toString()}${query ? `?${query}` : ''}${fragment}`;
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
 * Upper bound on how many URLs a single bulk operation may produce.
 * Matrix mode multiplies its inputs, so modest lists explode quickly:
 * 20 values in each of four fields is already 160,000 combinations,
 * which locks up the browser during render.
 */
export const MAX_BULK_URLS = 1000;

/**
 * Counts the combinations a matrix would produce without building any of them.
 */
export function countBulkMatrixCombinations(matrix: BulkMatrix): number {
  const optionalCount = (values?: string[]) =>
    values?.length ? values.length : 1;

  return (
    matrix.baseUrls.length *
    matrix.sources.length *
    matrix.mediums.length *
    matrix.campaigns.length *
    optionalCount(matrix.ids) *
    optionalCount(matrix.terms) *
    optionalCount(matrix.contents)
  );
}

/**
 * Generates multiple UTM URLs from a matrix of values (all combinations).
 * Throws when the matrix would exceed MAX_BULK_URLS.
 */
export function generateBulkUrlsMatrix(
  matrix: BulkMatrix,
  options: BuildUtmOptions = { normalize: true }
): GeneratedUrl[] {
  const total = countBulkMatrixCombinations(matrix);
  if (total > MAX_BULK_URLS) {
    throw new RangeError(
      `This matrix would generate ${total.toLocaleString()} URLs, above the limit of ${MAX_BULK_URLS.toLocaleString()}.`
    );
  }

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
 * Generates UTM URLs from individual rows (row-by-row mode).
 * Throws when there are more rows than MAX_BULK_URLS.
 */
export function generateBulkUrlsRows(
  rows: BulkRow[],
  options: BuildUtmOptions = { normalize: true }
): GeneratedUrl[] {
  if (rows.length > MAX_BULK_URLS) {
    throw new RangeError(
      `${rows.length.toLocaleString()} rows is above the limit of ${MAX_BULK_URLS.toLocaleString()}.`
    );
  }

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
