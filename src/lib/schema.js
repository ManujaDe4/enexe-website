// Structured data (JSON-LD) for search engines, built from the same data as the pages.
import pages from '../data/pages.json';
import services from '../data/services.json';
import { faqSchema } from './blocks.js';

const SITE = 'https://www.enexepl.com';
const orgId = { '@id': `${SITE}/#organization` };
const org = {
  '@type': 'Organization', ...orgId, name: 'ENEXE (Private) Limited', alternateName: 'Enexe', url: `${SITE}/`,
  logo: `${SITE}/img/apple-touch-icon.png`, foundingDate: '2001', email: 'info@enexepl.com', telephone: '+94 11 548 4648',
  address: [
    { '@type': 'PostalAddress', streetAddress: 'No. 37/1/1, Kirulapone Avenue', addressLocality: 'Colombo 05', addressCountry: 'LK' },
    { '@type': 'PostalAddress', streetAddress: 'No. 29/1, Purana Road, Wattegedara', addressLocality: 'Maharagama', addressCountry: 'LK' },
  ],
  sameAs: ['https://www.linkedin.com/company/enexepl/', 'https://www.instagram.com/enexe_/', 'https://www.facebook.com/profile.php?id=61596156868858'],
};

function breadcrumbs(path) {
  const parts = path.split('/').filter(Boolean);
  const trail = parts.map((_, i) => pages.find((p) => p.path === `/${parts.slice(0, i + 1).join('/')}/`)).filter(Boolean);
  if (!trail.length) return null;
  return { '@type': 'BreadcrumbList', itemListElement: [{ title: 'Home', path: '/' }, ...trail].map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, item: SITE + p.path })) };
}

export function schema(key, path) {
  const service = services.find((s) => s.id === key);
  const graph = [
    (key === 'home' || key === 'contact') && org,
    key === 'home' && { '@type': 'WebSite', url: `${SITE}/`, name: 'Enexe', publisher: orgId },
    service && { '@type': 'Service', name: service.name, description: service.text, url: SITE + service.path, areaServed: 'Sri Lanka', provider: { '@type': 'Organization', ...orgId, name: 'ENEXE (Private) Limited', url: `${SITE}/` } },
    key === 'faq' && { '@type': 'FAQPage', mainEntity: faqSchema() },
    breadcrumbs(path),
  ].filter(Boolean);
  return graph.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') : '';
}
