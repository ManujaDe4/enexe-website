import pages from '../data/pages.json';
const extra = ['/privacy/', '/terms/'];
export function GET({ site }) {
  const urls = [...pages.map((p) => p.path), ...extra].map((u) => `<url><loc>${new URL(u, site).href}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}
