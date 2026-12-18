// Search index, built from the finished page text so it never goes stale.
import pages from '../data/pages.json';
import { render, plainText } from '../lib/blocks.js';
const parts = import.meta.glob('../partials/*.html', { query: '?raw', import: 'default', eager: true });
export function GET() {
  const out = pages.map(({ key, path, title }) => ({ path, title, text: plainText(render(parts[`../partials/${key}.html`])).slice(0, 4000) }));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}
