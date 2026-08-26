'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  generateBulkUrlsRows,
  MAX_BULK_URLS,
  type GeneratedUrl,
} from '@/lib/utm/builder';
import { bulkRowSchema } from '@/validations/utm';

interface BulkRow {
  id: string;
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  utmId: string;
  term: string;
  content: string;
}

interface BulkRowsFormProps {
  onGenerate: (urls: GeneratedUrl[]) => void;
}

function createEmptyRow(): BulkRow {
  return {
    id: crypto.randomUUID(),
    baseUrl: '',
    source: '',
    medium: '',
    campaign: '',
    utmId: '',
    term: '',
    content: '',
  };
}

export function BulkRowsForm({ onGenerate }: BulkRowsFormProps) {
  const [rows, setRows] = useState<BulkRow[]>([createEmptyRow()]);
  const [showOptional, setShowOptional] = useState(false);
  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({});

  const updateRow = (id: string, field: keyof BulkRow, value: string) => {
    setRows(rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const addRow = () => {
    setRows([...rows, createEmptyRow()]);
  };

  const removeRow = (id: string) => {
    if (rows.length > 1) {
      setRows(rows.filter((row) => row.id !== id));
    }
  };

  const handleGenerate = () => {
    const rowErrors: Record<string, Record<string, string>> = {};
    const parsedRows: Parameters<typeof generateBulkUrlsRows>[0] = [];

    rows.forEach((row) => {
      // Same schema as the single-link builder, so the two cannot disagree.
      const parsed = bulkRowSchema.safeParse({
        baseUrl: row.baseUrl,
        source: row.source,
        medium: row.medium,
        campaign: row.campaign,
        id: row.utmId,
        term: row.term,
        content: row.content,
      });

      if (!parsed.success) {
        const fields: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const field = String(issue.path[0]);
          if (!fields[field]) fields[field] = issue.message;
        }
        rowErrors[row.id] = fields;
        return;
      }

      parsedRows.push(parsed.data);
    });

    if (Object.keys(rowErrors).length > 0) {
      setErrors(rowErrors);
      return;
    }

    if (parsedRows.length > MAX_BULK_URLS) {
      setErrors({});
      return;
    }

    setErrors({});
    onGenerate(generateBulkUrlsRows(parsedRows));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Row-by-Row Mode</CardTitle>
        <p className="text-sm text-muted-foreground">
          Add individual rows with specific UTM parameters for each URL.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th scope="col" className="pb-2 text-left font-medium">Base URL</th>
                <th scope="col" className="pb-2 text-left font-medium">Source</th>
                <th scope="col" className="pb-2 text-left font-medium">Medium</th>
                <th scope="col" className="pb-2 text-left font-medium">Campaign</th>
                {showOptional && (
                  <>
                    <th scope="col" className="pb-2 text-left font-medium">ID</th>
                    <th scope="col" className="pb-2 text-left font-medium">Term</th>
                    <th scope="col" className="pb-2 text-left font-medium">Content</th>
                  </>
                )}
                <th scope="col" className="pb-2 w-10"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="py-2 pr-2">
                    <Input
                      value={row.baseUrl}
                      aria-label={`Base URL for row ${rowIndex + 1}`}
                      aria-invalid={!!errors[row.id]?.baseUrl}
                      onChange={(e) => updateRow(row.id, 'baseUrl', e.target.value)}
                      placeholder="https://..."
                      error={!!errors[row.id]?.baseUrl}
                      className="min-w-[200px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.source}
                      aria-label={`Source for row ${rowIndex + 1}`}
                      aria-invalid={!!errors[row.id]?.source}
                      onChange={(e) => updateRow(row.id, 'source', e.target.value)}
                      placeholder="google"
                      error={!!errors[row.id]?.source}
                      className="min-w-[100px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.medium}
                      aria-label={`Medium for row ${rowIndex + 1}`}
                      aria-invalid={!!errors[row.id]?.medium}
                      onChange={(e) => updateRow(row.id, 'medium', e.target.value)}
                      placeholder="cpc"
                      error={!!errors[row.id]?.medium}
                      className="min-w-[100px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.campaign}
                      aria-label={`Campaign for row ${rowIndex + 1}`}
                      aria-invalid={!!errors[row.id]?.campaign}
                      onChange={(e) => updateRow(row.id, 'campaign', e.target.value)}
                      placeholder="summer"
                      error={!!errors[row.id]?.campaign}
                      className="min-w-[100px]"
                    />
                  </td>
                  {showOptional && (
                    <>
                      <td className="py-2 pr-2">
                        <Input
                          value={row.utmId}
                          aria-label={`ID for row ${rowIndex + 1}`}
                          aria-invalid={!!errors[row.id]?.id}
                          onChange={(e) => updateRow(row.id, 'utmId', e.target.value)}
                          placeholder="abc123"
                          className="min-w-[100px]"
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <Input
                          value={row.term}
                          aria-label={`Term for row ${rowIndex + 1}`}
                          aria-invalid={!!errors[row.id]?.term}
                          onChange={(e) => updateRow(row.id, 'term', e.target.value)}
                          placeholder="running shoes"
                          className="min-w-[100px]"
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <Input
                          value={row.content}
                          aria-label={`Content for row ${rowIndex + 1}`}
                          aria-invalid={!!errors[row.id]?.content}
                          onChange={(e) => updateRow(row.id, 'content', e.target.value)}
                          placeholder="banner_v1"
                          className="min-w-[100px]"
                        />
                      </td>
                    </>
                  )}
                  <td className="py-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove row ${rowIndex + 1}`}
                      onClick={() => removeRow(row.id)}
                      disabled={rows.length === 1}
                      className="h-8 w-8"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={showOptional}
          onClick={() => setShowOptional(!showOptional)}
        >
          {showOptional ? 'Hide' : 'Show'} optional parameters
        </Button>

        <div className="flex items-center justify-between pt-4">
          <Button variant="outline" onClick={addRow}>
            <svg
              className="mr-2 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Row
          </Button>
          <Button onClick={handleGenerate}>
            Generate {rows.length} URL(s)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
