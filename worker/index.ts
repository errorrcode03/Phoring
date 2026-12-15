/**
 * Cloudflare Worker entry for the Phoring Café site.
 *
 * Static files are served from `./dist` by Cloudflare's asset handling; this
 * Worker only owns the small JSON API under `/api/`. Requests it does not
 * handle fall through to the assets (with the configured single-page-app
 * fallback), so pages and deep links behave exactly as before.
 */
import { handleLifetimeVisit } from './lifetime-visits';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/lifetime-visits' || pathname.startsWith('/api/lifetime-visits/')) {
      return handleLifetimeVisit(request, env);
    }

    if (pathname.startsWith('/api/')) {
      return new Response('Not found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
