import { NextRequest, NextResponse } from 'next/server';
import { getUtmLinkById, deleteUtmLink } from '@/db/queries/utm-links';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const link = await getUtmLinkById(id);

    if (!link) {
      return NextResponse.json(
        { success: false, error: 'Link not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: link });
  } catch (error) {
    console.error('Failed to get UTM link:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get UTM link' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await deleteUtmLink(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Link not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Link deleted' });
  } catch (error) {
    console.error('Failed to delete UTM link:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete UTM link' },
      { status: 500 }
    );
  }
}
