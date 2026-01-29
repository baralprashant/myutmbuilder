import { NextRequest, NextResponse } from 'next/server';
import { getPresets, createPreset } from '@/db/queries/presets';
import { presetFormSchema } from '@/validations/preset';

export async function GET() {
  try {
    const presetsData = await getPresets();
    return NextResponse.json({ success: true, data: presetsData });
  } catch (error) {
    console.error('Failed to get presets:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get presets' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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

    const preset = await createPreset({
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

    return NextResponse.json({ success: true, data: preset }, { status: 201 });
  } catch (error) {
    console.error('Failed to create preset:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create preset' },
      { status: 500 }
    );
  }
}
