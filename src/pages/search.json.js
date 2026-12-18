import pages from '../data/pages.json';
export function GET() {
  return new Response(JSON.stringify(pages.map(({ path, title, text }) => ({ path, title, text }))), { headers: { 'Content-Type': 'application/json' } });
}
