import type { SavedLink } from '@/lib/storage/types';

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

  let str = String(value);

  // Spreadsheet applications execute cells beginning with these characters, and
  // any visitor can put arbitrary text into a label or URL. Prefix with a single
  // quote so the value is shown literally rather than evaluated.
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  // \r matters as much as \n: a bare carriage return splits the row.
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/**
 * Generates CSV content from UTM links
 */
export function generateCsv(
  links: SavedLink[],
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
    escapeCsvValue(link.createdAt),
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
