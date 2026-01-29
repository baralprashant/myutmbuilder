import { NextRequest, NextResponse } from 'next/server';
import { getUtmLinks, getUtmLinksByIds } from '@/db/queries/utm-links';
import { generateCsv } from '@/lib/csv/export';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { linkIds } = body;

    let links;

    if (linkIds && Array.isArray(linkIds) && linkIds.length > 0) {
      // Export specific links
      links = await getUtmLinksByIds(linkIds);
    } else {
      // Export all links
      const result = await getUtmLinks({ limit: 10000 });
      links = result.links;
    }

    if (links.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No links found to export' },
        { status: 404 }
      );
    }

    const csvContent = generateCsv(links);
    const filename = `utm-links-${new Date().toISOString().split('T')[0]}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('CSV export error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate CSV' },
      { status: 500 }
    );
  }
}
