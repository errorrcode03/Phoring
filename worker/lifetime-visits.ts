/**
 * Lifetime website visits, stored in Cloudflare D1.
 *
 * Counting rule: one visit per visitor session. A session is counted the first
 * time it registers with the site, and the same session never counts again, so
 * reloads, React rerenders, and client-side route changes do not inflate the
 * total. The client stores its session identifier in sessionStorage; the
 * primary key of the `visits` table makes a repeated registration a no-op even
 * if a second request arrives.
 *
 *   POST /api/lifetime-visits
 *     body: { "sessionId": "<uuid>" }   (optional with `X-Phoring-Visit: 1`)
 *   GET  /api/lifetime-visits
 *     →    { "count": <lifetime number of counted sessions> }
 *
 * If D1 is unavailable or unconfigured, both routes answer 503 `unavailable`.
 * The site then shows no number rather than a placeholder.
 */

const COUNTED_HEADER = 'x-phoring-visit';
const MAX_BODY_BYTES = 512;

const sessionIdPattern = /^[A-Za-z0-9_-]{16,64}$/;

function jsonResponse(body: object, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

function textResponse(text: string, status: number): Response {
  return new Response(text, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function headerFlag(request: Request): boolean {
  return (request.headers.get(COUNTED_HEADER) ?? '').trim() === '1';
}

/** Counts only session identifiers the site itself could have generated. */
function isSessionId(value: unknown): value is string {
  return typeof value === 'string' && sessionIdPattern.test(value);
}

async function readBodySessionId(request: Request): Promise<unknown> {
  const raw = await request.text();
  if (!raw.trim() || raw.length > MAX_BODY_BYTES) return null;

  try {
    const parsed = JSON.parse(raw) as { sessionId?: unknown };
    return parsed?.sessionId ?? null;
  } catch {
    return null;
  }
}

function hasCounter(env: Env): boolean {
  // Wrangler supplies the D1 binding when the database is configured. If it is
  // missing, the routes answer "unavailable" instead of inventing a count.
  return Boolean(env.VISIT_COUNTER);
}

async function readCount(env: Env): Promise<number> {
  const row = await env.VISIT_COUNTER.prepare('SELECT COUNT(*) AS total FROM visits').first<{
    total: number | string;
  }>();
  const total = Number(row?.total ?? 0);

  return Number.isFinite(total) && total > 0 ? Math.trunc(total) : 0;
}

async function countSession(
  request: Request,
  env: Env,
  sessionId: unknown,
): Promise<Response> {
  // A request flagged as already counted (for example from another tab in the
  // same session) only reads the total.
  const alreadyCounted = headerFlag(request);

  if (!alreadyCounted) {
    if (!isSessionId(sessionId)) {
      return jsonResponse({ error: 'invalid-session' }, 400);
    }

    await env.VISIT_COUNTER.prepare(
      'INSERT OR IGNORE INTO visits (session_id) VALUES (?)',
    )
      .bind(sessionId)
      .run();
  }

  return jsonResponse({ count: await readCount(env) });
}

export async function handleLifetimeVisit(request: Request, env: Env): Promise<Response> {
  if (!hasCounter(env)) {
    // Not configured yet: never answer with a made-up number.
    return jsonResponse({ error: 'unavailable' }, 503);
  }

  try {
    if (request.method === 'GET' || request.method === 'HEAD') {
      return jsonResponse({ count: await readCount(env) });
    }

    if (request.method !== 'POST') {
      return textResponse('Method not allowed', 405);
    }

    const fromBody = request.headers.get('content-type')?.includes('application/json')
      ? await readBodySessionId(request)
      : null;

    return await countSession(request, env, fromBody);
  } catch {
    return jsonResponse({ error: 'unavailable' }, 503);
  }
}
