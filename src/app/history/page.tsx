import { HistoryList } from '@/components/history/history-list';
import { db } from '@/db';
import { utmLinks } from '@/db/schema';
import { desc, sql } from 'drizzle-orm';

async function getInitialLinks() {
  try {
    const [links, countResult] = await Promise.all([
      db.select().from(utmLinks).orderBy(desc(utmLinks.createdAt)).limit(20),
      db.select({ count: sql<number>`count(*)` }).from(utmLinks),
    ]);

    return {
      links,
      total: Number(countResult[0]?.count || 0),
    };
  } catch {
    return { links: [], total: 0 };
  }
}

export default async function HistoryPage() {
  const { links, total } = await getInitialLinks();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">History</h1>
        <p className="text-muted-foreground">
          View and manage your saved UTM links
        </p>
      </div>

      <HistoryList initialLinks={links} initialTotal={total} />
    </div>
  );
}
