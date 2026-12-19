// Cloudflare Worker entry. Static pages and files are served straight from dist/
// by Cloudflare; only /api/* reaches this code (see run_worker_first in wrangler.jsonc).
import { handleForm } from '../lib/forms.js';

const FORMS = { '/api/contact': 'contact', '/api/support': 'support' };

export default {
  async fetch(request, env) {
    const kind = FORMS[new URL(request.url).pathname];
    if (!kind) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
    return handleForm({ request, env }, kind);
  },
};
