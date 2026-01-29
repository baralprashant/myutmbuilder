'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateBulkUrlsRows, type GeneratedUrl } from '@/lib/utm/builder';
import { validateUrl } from '@/lib/utm/validator';

interface BulkRow {
  id: string;
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
}

interface BulkRowsFormProps {
  onGenerate: (urls: GeneratedUrl[]) => void;
}

function createEmptyRow(): BulkRow {
  return {
    id: Math.random().toString(36).substring(2, 9),
    baseUrl: '',
    source: '',
    medium: '',
    campaign: '',
  };
}

export function BulkRowsForm({ onGenerate }: BulkRowsFormProps) {
  const [rows, setRows] = useState<BulkRow[]>([createEmptyRow()]);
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
    const newErrors: Record<string, Record<string, string>> = {};
    let hasErrors = false;

    rows.forEach((row) => {
      const rowErrors: Record<string, string> = {};

      if (!row.baseUrl.trim()) {
        rowErrors.baseUrl = 'Required';
        hasErrors = true;
      } else if (!validateUrl(row.baseUrl).valid) {
        rowErrors.baseUrl = 'Invalid URL';
        hasErrors = true;
      }

      if (!row.source.trim()) {
        rowErrors.source = 'Required';
        hasErrors = true;
      }
      if (!row.medium.trim()) {
        rowErrors.medium = 'Required';
        hasErrors = true;
      }
      if (!row.campaign.trim()) {
        rowErrors.campaign = 'Required';
        hasErrors = true;
      }

      if (Object.keys(rowErrors).length > 0) {
        newErrors[row.id] = rowErrors;
      }
    });

    setErrors(newErrors);

    if (hasErrors) return;

    const validRows = rows.map((row) => ({
      baseUrl: validateUrl(row.baseUrl).normalized || row.baseUrl,
      source: row.source.trim(),
      medium: row.medium.trim(),
      campaign: row.campaign.trim(),
    }));

    const generated = generateBulkUrlsRows(validRows);
    onGenerate(generated);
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
                <th className="pb-2 text-left font-medium">Base URL</th>
                <th className="pb-2 text-left font-medium">Source</th>
                <th className="pb-2 text-left font-medium">Medium</th>
                <th className="pb-2 text-left font-medium">Campaign</th>
                <th className="pb-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="py-2 pr-2">
                    <Input
                      value={row.baseUrl}
                      onChange={(e) => updateRow(row.id, 'baseUrl', e.target.value)}
                      placeholder="https://..."
                      error={!!errors[row.id]?.baseUrl}
                      className="min-w-[200px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.source}
                      onChange={(e) => updateRow(row.id, 'source', e.target.value)}
                      placeholder="google"
                      error={!!errors[row.id]?.source}
                      className="min-w-[100px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.medium}
                      onChange={(e) => updateRow(row.id, 'medium', e.target.value)}
                      placeholder="cpc"
                      error={!!errors[row.id]?.medium}
                      className="min-w-[100px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.campaign}
                      onChange={(e) => updateRow(row.id, 'campaign', e.target.value)}
                      placeholder="summer"
                      error={!!errors[row.id]?.campaign}
                      className="min-w-[100px]"
                    />
                  </td>
                  <td className="py-2">
                    <Button
                      variant="ghost"
                      size="icon"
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
