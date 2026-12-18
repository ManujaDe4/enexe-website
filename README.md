# Enexe website

The public website for Enexe (Private) Limited, www.enexepl.com.

Built with [Astro](https://astro.build) as a fully static site. Every page is plain HTML and CSS, with one small script (`public/js/site.js`) for the menu, search, forms, tabs and the coverage map.

## Run it locally

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # writes the static site to dist/
npm run preview   # serves dist/
```

Node 20 or newer.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/layouts/Base.astro` | Page shell: head tags, SEO, header, footer, search |
| `src/pages/[...slug].astro` | Builds one page per entry in `src/data/pages.json` |
| `src/partials/*.html` | The body of each page |
| `src/data/pages.json` | Page list: URL, title, meta description, search text |
| `src/pages/privacy.astro`, `terms.astro` | Placeholders until Enexe supplies the text |
| `public/css/` | Styles. `prod.css` holds production-only rules |
| `public/js/site.js` | All site behaviour |
| `public/img/` | Images, client logos (`img/cl/`) and the logo |
| `tools/import_prototype.py` | One-time importer from the approved prototype |

## Site map

| Page | URL |
| --- | --- |
| Home | `/` |
| About | `/about/` |
| People and workplace | `/about/people/` |
| Island-wide coverage | `/about/coverage/` |
| Clients | `/about/clients/` |
| Alliance partners | `/about/alliance/` |
| Policies | `/about/policies/` |
| Offerings | `/offerings/` |
| IT infrastructure management | `/offerings/infrastructure-management/` |
| Infrastructure migrations | `/offerings/infrastructure-migrations/` |
| IT staffing | `/offerings/it-staffing/` |
| Equipment rental | `/offerings/equipment-rental/` |
| Support portal | `/support/` |
| Contact | `/contact/` |

## Still to do before launch

- Move the remaining content into editable data files, then apply the CTO's content update.
- Form backend for `/api/contact` and `/api/support` (Cloudflare Pages Function with Turnstile).
- Security headers (`public/_headers`), redirects from old URLs (`public/_redirects`), social share image (`public/img/og-image.png`).
- Privacy policy and terms text from Enexe.

Until the form backend is live, the forms show the Enexe email and phone number if sending fails.
