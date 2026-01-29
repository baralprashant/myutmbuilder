import { UtmForm } from '@/components/utm/utm-form';
import { db } from '@/db';
import { presets, utmLinks } from '@/db/schema';
import { desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

async function getPresets() {
  try {
    return await db.select().from(presets).orderBy(desc(presets.usageCount)).limit(5);
  } catch {
    // Database not connected or tables don't exist yet
    return [];
  }
}

async function saveLink(data: {
  baseUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmId?: string;
  utmTerm?: string;
  utmContent?: string;
  fullUrl: string;
  label?: string;
}) {
  'use server';

  await db.insert(utmLinks).values({
    baseUrl: data.baseUrl,
    utmSource: data.utmSource,
    utmMedium: data.utmMedium,
    utmCampaign: data.utmCampaign,
    utmId: data.utmId || null,
    utmTerm: data.utmTerm || null,
    utmContent: data.utmContent || null,
    fullUrl: data.fullUrl,
    label: data.label || null,
  });

  revalidatePath('/history');
}

export default async function HomePage() {
  const presetsData = await getPresets();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">UTM Builder</h1>
        <p className="text-muted-foreground">
          Create tracking URLs for your marketing campaigns
        </p>
      </div>

      <UtmForm presets={presetsData} onSave={saveLink} />
    </div>
  );
}
