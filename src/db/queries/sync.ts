import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { presets, utmLinks } from '@/db/schema';
import type { SavedLink, SavedPreset } from '@/lib/storage/types';

/**
 * Cloud sync for the Pro tier.
 *
 * Client-generated UUIDs are kept as the row identity so a device can sync the
 * same item twice without duplicating it. Every statement is scoped to the
 * owner, and conflicts never overwrite a row belonging to someone else.
 */

export interface SyncPayload {
  links: SavedLink[];
  presets: SavedPreset[];
}

export interface MergeResult {
  linksAdded: number;
  presetsWritten: number;
}

/**
 * References the row Postgres was about to insert, for the DO UPDATE clause.
 * The column name is a fixed literal from this file, never user input.
 */
function excluded(column: string) {
  return sql.raw(`excluded."${column}"`);
}

function toDate(iso: string): Date {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export async function fetchUserData(userId: string): Promise<SyncPayload> {
  const [linkRows, presetRows] = await Promise.all([
    db
      .select()
      .from(utmLinks)
      .where(eq(utmLinks.userId, userId))
      .orderBy(desc(utmLinks.createdAt)),
    db
      .select()
      .from(presets)
      .where(eq(presets.userId, userId))
      .orderBy(desc(presets.createdAt)),
  ]);

  return {
    links: linkRows.map((row) => ({
      id: row.id,
      baseUrl: row.baseUrl,
      utmSource: row.utmSource,
      utmMedium: row.utmMedium,
      utmCampaign: row.utmCampaign,
      utmId: row.utmId ?? undefined,
      utmTerm: row.utmTerm ?? undefined,
      utmContent: row.utmContent ?? undefined,
      fullUrl: row.fullUrl,
      label: row.label ?? undefined,
      createdAt: row.createdAt.toISOString(),
    })),
    presets: presetRows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description ?? undefined,
      defaultSource: row.defaultSource ?? undefined,
      defaultMedium: row.defaultMedium ?? undefined,
      defaultCampaign: row.defaultCampaign ?? undefined,
      defaultId: row.defaultId ?? undefined,
      defaultTerm: row.defaultTerm ?? undefined,
      defaultContent: row.defaultContent ?? undefined,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
  };
}

export async function mergeUserData(
  userId: string,
  payload: SyncPayload
): Promise<MergeResult> {
  let linksAdded = 0;
  let presetsWritten = 0;

  if (payload.links.length > 0) {
    // Links are immutable once created, so an existing id is simply skipped.
    // doNothing also means a colliding id from another account cannot be
    // hijacked, it is just ignored.
    const inserted = await db
      .insert(utmLinks)
      .values(
        payload.links.map((link) => ({
          id: link.id,
          userId,
          baseUrl: link.baseUrl,
          utmSource: link.utmSource,
          utmMedium: link.utmMedium,
          utmCampaign: link.utmCampaign,
          utmId: link.utmId ?? null,
          utmTerm: link.utmTerm ?? null,
          utmContent: link.utmContent ?? null,
          fullUrl: link.fullUrl,
          label: link.label ?? null,
          createdAt: toDate(link.createdAt),
        }))
      )
      .onConflictDoNothing({ target: utmLinks.id })
      .returning({ id: utmLinks.id });

    linksAdded = inserted.length;
  }

  if (payload.presets.length > 0) {
    // Presets are editable, so an existing row is updated, but only when the
    // caller already owns it.
    const written = await db
      .insert(presets)
      .values(
        payload.presets.map((preset) => ({
          id: preset.id,
          userId,
          name: preset.name,
          description: preset.description ?? null,
          defaultSource: preset.defaultSource ?? null,
          defaultMedium: preset.defaultMedium ?? null,
          defaultCampaign: preset.defaultCampaign ?? null,
          defaultId: preset.defaultId ?? null,
          defaultTerm: preset.defaultTerm ?? null,
          defaultContent: preset.defaultContent ?? null,
          createdAt: toDate(preset.createdAt),
          updatedAt: toDate(preset.updatedAt),
        }))
      )
      .onConflictDoUpdate({
        target: presets.id,
        set: {
          name: excluded('name'),
          description: excluded('description'),
          defaultSource: excluded('default_source'),
          defaultMedium: excluded('default_medium'),
          defaultCampaign: excluded('default_campaign'),
          defaultId: excluded('default_id'),
          defaultTerm: excluded('default_term'),
          defaultContent: excluded('default_content'),
          updatedAt: excluded('updated_at'),
        },
        setWhere: eq(presets.userId, userId),
      })
      .returning({ id: presets.id });

    presetsWritten = written.length;
  }

  return { linksAdded, presetsWritten };
}

export async function deleteUserLink(
  userId: string,
  id: string
): Promise<boolean> {
  const deleted = await db
    .delete(utmLinks)
    .where(and(eq(utmLinks.id, id), eq(utmLinks.userId, userId)))
    .returning({ id: utmLinks.id });

  return deleted.length > 0;
}

export async function deleteUserPreset(
  userId: string,
  id: string
): Promise<boolean> {
  const deleted = await db
    .delete(presets)
    .where(and(eq(presets.id, id), eq(presets.userId, userId)))
    .returning({ id: presets.id });

  return deleted.length > 0;
}
