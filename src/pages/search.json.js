// Search index, built from the finished page text so it never goes stale.
import pages from '../data/pages.json';
import { render, plainText } from '../lib/blocks.js';
const extra = [
  { path: '/privacy/', title: 'Privacy policy', about: 'How we collect, use and protect personal information.', text: 'How Enexe collects, uses and protects personal information on this website.' },
  { path: '/terms/', title: 'Terms of use', about: 'The terms that apply when you use this website.', text: 'The terms that apply when you use the Enexe website.' },
];
const parts = import.meta.glob('../partials/*.html', { query: '?raw', import: 'default', eager: true });
export function GET() {
  const out = pages.map(({ key, path, title, description }) => ({ path, title, about: description, text: plainText(render(parts[`../partials/${key}.html`])).slice(0, 9000) })).concat(extra);
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}
