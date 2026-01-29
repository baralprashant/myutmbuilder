import { db } from '@/db';
import { utmLinks, type NewUtmLink, type UtmLink } from '@/db/schema';
import { desc, eq, like, or, sql } from 'drizzle-orm';

export async function getUtmLinks(options?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<{ links: UtmLink[]; total: number }> {
  const page = options?.page || 1;
  const limit = options?.limit || 20;
  const offset = (page - 1) * limit;
  const search = options?.search;

  let query = db.select().from(utmLinks);
  let countQuery = db.select({ count: sql<number>`count(*)` }).from(utmLinks);

  if (search) {
    const searchCondition = or(
      like(utmLinks.utmCampaign, `%${search}%`),
      like(utmLinks.utmSource, `%${search}%`),
      like(utmLinks.utmMedium, `%${search}%`),
      like(utmLinks.label, `%${search}%`),
      like(utmLinks.baseUrl, `%${search}%`)
    );
    query = query.where(searchCondition) as typeof query;
    countQuery = countQuery.where(searchCondition) as typeof countQuery;
  }

  const [links, countResult] = await Promise.all([
    query.orderBy(desc(utmLinks.createdAt)).limit(limit).offset(offset),
    countQuery,
  ]);

  return {
    links,
    total: Number(countResult[0]?.count || 0),
  };
}

export async function getUtmLinkById(id: string): Promise<UtmLink | null> {
  const result = await db
    .select()
    .from(utmLinks)
    .where(eq(utmLinks.id, id))
    .limit(1);

  return result[0] || null;
}

export async function createUtmLink(data: NewUtmLink): Promise<UtmLink> {
  const result = await db.insert(utmLinks).values(data).returning();
  return result[0];
}

export async function deleteUtmLink(id: string): Promise<boolean> {
  const result = await db.delete(utmLinks).where(eq(utmLinks.id, id)).returning();
  return result.length > 0;
}

export async function getUtmLinksByIds(ids: string[]): Promise<UtmLink[]> {
  if (ids.length === 0) return [];

  return await db
    .select()
    .from(utmLinks)
    .where(sql`${utmLinks.id} IN ${ids}`);
}
