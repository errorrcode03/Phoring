/**
 * Lifetime website visits — client side.
 *
 * The number lives in Cloudflare D1 and is read through the site's Worker
 * (`GET /api/lifetime-visits`). A visit is counted once per visitor session:
 * the first time a session registers, the browser asks the Worker to count it
 * and remembers that it did in sessionStorage. sessionStorage is per tab and
 * resets for a new session, which is exactly the scope the count needs.
 *
 * A stable session identifier (localStorage) lets other tabs of the same
 * session read the total without counting again, and the database's primary
 * key makes a repeated registration a no-op. There is no stored total and no
 * fallback number: if the service is unreachable the UI says so.
 */

const API_PATH = '/api/lifetime-visits';
const SESSION_KEY = 'phoring.visit-session';
const COUNTED_KEY = 'phoring.visit-counted';
const REQUEST_TIMEOUT_MS = 8000;

export type LifetimeVisitsState = {
  status: 'loading' | 'ready' | 'unavailable';
  count: number | null;
};

function readStored(kind: 'sessionStorage' | 'localStorage', key: string): string | null {
  try {
    return window[kind]?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function writeStored(kind: 'sessionStorage' | 'localStorage', key: string, value: string): void {
  try {
    window[kind]?.setItem(key, value);
  } catch {
    // Storage can be blocked. The count still works; it may just be requested
    // again, which the database de-duplicates by session identifier.
  }
}

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }

  return Array.from({ length: 4 }, () =>
    Math.floor(Math.random() * 0x100000000)
      .toString(16)
      .padStart(8, '0'),
  ).join('');
}

function sessionId(): string {
  const stored = readStored('localStorage', SESSION_KEY);
  if (stored) return stored;

  const created = createSessionId();
  writeStored('localStorage', SESSION_KEY, created);
  return created;
}

async function requestCount(
  init: { method: 'GET' } | { method: 'POST'; sessionId: string; alreadyCounted: boolean },
): Promise<number | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers: Record<string, string> = { accept: 'application/json' };
    if (init.method === 'POST') {
      headers['content-type'] = 'application/json';
      if (init.alreadyCounted) headers['x-phoring-visit'] = '1';
    }

    const response = await fetch(API_PATH, {
      method: init.method,
      headers,
      body:
        init.method === 'POST' ? JSON.stringify({ sessionId: init.sessionId }) : undefined,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'same-origin',
      signal: controller.signal,
    });

    if (!response.ok) return null;

    const count = ((await response.json()) as { count?: unknown } | null)?.count;

    return typeof count === 'number' && Number.isInteger(count) && count >= 0 ? count : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Reads the current lifetime total from the Worker without counting a visit.
 */
export async function readLifetimeVisits(): Promise<LifetimeVisitsState> {
  const count = await requestCount({ method: 'GET' });
  return count === null ? { status: 'unavailable', count: null } : { status: 'ready', count };
}

/**
 * Counts this browser session once, then returns the real lifetime total.
 * Meant to be called from a single effect per page load; periodic refreshes
 * should call `readLifetimeVisits` so they never register a repeat visit.
 */
export async function fetchLifetimeVisits(): Promise<LifetimeVisitsState> {
  const id = sessionId();
  const countedInTab = readStored('sessionStorage', COUNTED_KEY) === '1';

  if (!countedInTab) {
    writeStored('sessionStorage', COUNTED_KEY, '1');
    // The retry covers a lost response; the server de-duplicates by session id.
    const counted =
      (await requestCount({ method: 'POST', sessionId: id, alreadyCounted: false })) ??
      (await requestCount({ method: 'POST', sessionId: id, alreadyCounted: false }));

    if (counted !== null) return { status: 'ready', count: counted };
  }

  // Already counted elsewhere, or counting failed: read the stored total.
  return readLifetimeVisits();
}

export function formatVisitCount(count: number): string {
  return count.toLocaleString('en-IN');
}
