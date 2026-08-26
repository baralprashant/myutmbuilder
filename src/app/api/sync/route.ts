import { fetchUserData, mergeUserData } from '@/db/queries/sync';
import { requirePro } from '@/lib/auth/session';
import { syncPayloadSchema } from '@/validations/sync';

/** Cloud sync reads and writes live data, so it must never be cached. */
export const dynamic = 'force-dynamic';

/** Pull everything this account has stored. */
export async function GET(request: Request): Promise<Response> {
  const access = await requirePro(request.headers);
  if (!access.ok) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  try {
    const data = await fetchUserData(access.user.id);
    return Response.json({ data });
  } catch (error) {
    console.error('Sync read failed:', error);
    return Response.json({ error: 'Could not load your data.' }, { status: 500 });
  }
}

/** Push this browser's items up, merging rather than replacing. */
export async function POST(request: Request): Promise<Response> {
  const access = await requirePro(request.headers);
  if (!access.ok) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = syncPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: 'Invalid sync payload.', issues: parsed.error.issues.slice(0, 5) },
      { status: 400 }
    );
  }

  try {
    const merged = await mergeUserData(access.user.id, parsed.data);
    const data = await fetchUserData(access.user.id);

    return Response.json({ merged, data });
  } catch (error) {
    console.error('Sync write failed:', error);
    return Response.json({ error: 'Could not save your data.' }, { status: 500 });
  }
}
