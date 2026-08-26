import { toNextJsHandler } from 'better-auth/next-js';
import { auth } from '@/lib/auth/config';

/**
 * Better Auth handles sign-in, sign-up, sessions and the Stripe webhook under
 * this one catch-all route.
 *
 * When accounts are not configured the app still runs as a browser-only tool,
 * so these endpoints report that clearly instead of throwing.
 */
const handlers = auth ? toNextJsHandler(auth) : null;

function notConfigured(): Response {
  return Response.json(
    {
      error: 'Accounts are not enabled on this deployment.',
      detail: 'Set BETTER_AUTH_SECRET and DATABASE_URL to enable cloud sync.',
    },
    { status: 503 }
  );
}

export async function GET(request: Request): Promise<Response> {
  return handlers ? handlers.GET(request) : notConfigured();
}

export async function POST(request: Request): Promise<Response> {
  return handlers ? handlers.POST(request) : notConfigured();
}
