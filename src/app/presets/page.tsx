import { PresetList } from '@/components/presets/preset-list';
import { db } from '@/db';
import { presets } from '@/db/schema';
import { desc } from 'drizzle-orm';

async function getPresets() {
  try {
    return await db.select().from(presets).orderBy(desc(presets.createdAt));
  } catch {
    return [];
  }
}

export default async function PresetsPage() {
  const presetsData = await getPresets();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Presets</h1>
        <p className="text-muted-foreground">
          Save and manage your common UTM configurations
        </p>
      </div>

      <PresetList initialPresets={presetsData} />
    </div>
  );
}
