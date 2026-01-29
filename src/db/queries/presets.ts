import { db } from '@/db';
import { presets, type NewPreset, type Preset } from '@/db/schema';
import { desc, eq, sql } from 'drizzle-orm';

export async function getPresets(): Promise<Preset[]> {
  return await db.select().from(presets).orderBy(desc(presets.usageCount));
}

export async function getPresetById(id: string): Promise<Preset | null> {
  const result = await db
    .select()
    .from(presets)
    .where(eq(presets.id, id))
    .limit(1);

  return result[0] || null;
}

export async function createPreset(data: NewPreset): Promise<Preset> {
  const result = await db.insert(presets).values(data).returning();
  return result[0];
}

export async function updatePreset(
  id: string,
  data: Partial<NewPreset>
): Promise<Preset | null> {
  const result = await db
    .update(presets)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(presets.id, id))
    .returning();

  return result[0] || null;
}

export async function deletePreset(id: string): Promise<boolean> {
  const result = await db.delete(presets).where(eq(presets.id, id)).returning();
  return result.length > 0;
}

export async function incrementPresetUsage(id: string): Promise<void> {
  await db
    .update(presets)
    .set({
      usageCount: sql`${presets.usageCount} + 1`,
      lastUsedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(presets.id, id));
}
