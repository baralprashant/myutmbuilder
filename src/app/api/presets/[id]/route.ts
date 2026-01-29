import { NextRequest, NextResponse } from 'next/server';
import {
  getPresetById,
  updatePreset,
  deletePreset,
} from '@/db/queries/presets';
import { presetFormSchema } from '@/validations/preset';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const preset = await getPresetById(id);

    if (!preset) {
      return NextResponse.json(
        { success: false, error: 'Preset not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: preset });
  } catch (error) {
    console.error('Failed to get preset:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get preset' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validated = presetFormSchema.safeParse(body);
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

    const preset = await updatePreset(id, {
      name: validated.data.name,
      description: validated.data.description || null,
      defaultSource: validated.data.defaultSource || null,
      defaultMedium: validated.data.defaultMedium || null,
      defaultCampaign: validated.data.defaultCampaign || null,
      defaultId: validated.data.defaultId || null,
      defaultTerm: validated.data.defaultTerm || null,
      defaultContent: validated.data.defaultContent || null,
      autoLowercase: validated.data.autoLowercase ?? true,
    });

    if (!preset) {
      return NextResponse.json(
        { success: false, error: 'Preset not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: preset });
  } catch (error) {
    console.error('Failed to update preset:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update preset' },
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
    const deleted = await deletePreset(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Preset not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Preset deleted' });
  } catch (error) {
    console.error('Failed to delete preset:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete preset' },
      { status: 500 }
    );
  }
}
