import { NextRequest, NextResponse } from 'next/server';
import { getUtmLinks, createUtmLink } from '@/db/queries/utm-links';
import { utmFormSchema } from '@/validations/utm';
import { buildUtmUrl } from '@/lib/utm/builder';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || undefined;

    const result = await getUtmLinks({ page, limit, search });

    return NextResponse.json({
      success: true,
      data: result.links,
      meta: {
        total: result.total,
        page,
        limit,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    console.error('Failed to get UTM links:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get UTM links' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validated = utmFormSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: validated.error.issues,
        },
        { status: 400 }
      );
    }

    const fullUrl = buildUtmUrl(validated.data.baseUrl, {
      source: validated.data.utmSource,
      medium: validated.data.utmMedium,
      campaign: validated.data.utmCampaign,
      id: validated.data.utmId,
      term: validated.data.utmTerm,
      content: validated.data.utmContent,
    });

    const link = await createUtmLink({
      baseUrl: validated.data.baseUrl,
      utmSource: validated.data.utmSource,
      utmMedium: validated.data.utmMedium,
      utmCampaign: validated.data.utmCampaign,
      utmId: validated.data.utmId || null,
      utmTerm: validated.data.utmTerm || null,
      utmContent: validated.data.utmContent || null,
      fullUrl,
      label: validated.data.label || null,
    });

    return NextResponse.json({ success: true, data: link }, { status: 201 });
  } catch (error) {
    console.error('Failed to create UTM link:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create UTM link' },
      { status: 500 }
    );
  }
}
