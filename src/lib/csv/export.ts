import type { UtmLink } from '@/db/schema';

export interface CsvExportOptions {
  includeHeaders?: boolean;
  filename?: string;
}

/**
 * Escapes a value for CSV format
 */
function escapeCsvValue(value: string | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }

  const str = String(value);

  // If value contains comma, quote, or newline, wrap in quotes and escape internal quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/**
 * Generates CSV content from UTM links
 */
export function generateCsv(
  links: UtmLink[],
  options: CsvExportOptions = {}
): string {
  const { includeHeaders = true } = options;

  const headers = [
    'Full URL',
    'Base URL',
    'Source',
    'Medium',
    'Campaign',
    'ID',
    'Term',
    'Content',
    'Label',
    'Created At',
  ];

  const rows = links.map((link) => [
    escapeCsvValue(link.fullUrl),
    escapeCsvValue(link.baseUrl),
    escapeCsvValue(link.utmSource),
    escapeCsvValue(link.utmMedium),
    escapeCsvValue(link.utmCampaign),
    escapeCsvValue(link.utmId),
    escapeCsvValue(link.utmTerm),
    escapeCsvValue(link.utmContent),
    escapeCsvValue(link.label),
    escapeCsvValue(link.createdAt.toISOString()),
  ]);

  const csvRows = includeHeaders ? [headers, ...rows] : rows;

  return csvRows.map((row) => row.join(',')).join('\n');
}

/**
 * Creates a downloadable Blob from CSV content
 */
export function createCsvBlob(csvContent: string): Blob {
  return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
}

/**
 * Triggers browser download of CSV file
 */
export function downloadCsv(
  csvContent: string,
  filename: string = `utm-links-${Date.now()}.csv`
): void {
  const blob = createCsvBlob(csvContent);
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Generates CSV for bulk generated URLs (before saving to DB)
 */
export function generateBulkCsv(
  urls: Array<{
    baseUrl: string;
    params: {
      source: string;
      medium: string;
      campaign: string;
      id?: string;
      term?: string;
      content?: string;
    };
    fullUrl: string;
  }>
): string {
  const headers = [
    'Full URL',
    'Base URL',
    'Source',
    'Medium',
    'Campaign',
    'ID',
    'Term',
    'Content',
  ];

  const rows = urls.map((url) => [
    escapeCsvValue(url.fullUrl),
    escapeCsvValue(url.baseUrl),
    escapeCsvValue(url.params.source),
    escapeCsvValue(url.params.medium),
    escapeCsvValue(url.params.campaign),
    escapeCsvValue(url.params.id),
    escapeCsvValue(url.params.term),
    escapeCsvValue(url.params.content),
  ]);

  return [headers, ...rows].map((row) => row.join(',')).join('\n');
}
