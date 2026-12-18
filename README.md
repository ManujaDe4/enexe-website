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
| `src/data/pages.json` | Page list: URL, browser title, meta description |
| `src/data/clients.json` | Client groups, tabs and logos, and the home page logo rows |
| `src/data/faq.json` | Home page questions and answers |
| `src/data/coverage.json` | Service hubs shown on the coverage map |
| `src/lib/blocks.js` | Turns the data files into page HTML |
| `src/pages/privacy.astro`, `terms.astro` | Placeholders until Enexe supplies the text |
| `public/css/` | Styles. `prod.css` holds production-only rules |
| `public/js/site.js` | All site behaviour |
| `public/img/` | Images, client logos (`img/cl/`) and the logo |

## Updating content

- **Text on a page:** edit that page's file in `src/partials/`.
- **Page title or search description:** edit `src/data/pages.json`.
- **Clients:** add the logo to `public/img/cl/` as a transparent PNG, then add it to a group in `src/data/clients.json` (and to `home_rows` to show it on the home page).
- **FAQ:** edit `src/data/faq.json`.
- **Service hubs:** edit `src/data/coverage.json`.

A partial shows where a data block goes with a marker such as `<!--block:faq-->`. The search index is rebuilt from the page text on every build.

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

- Apply the CTO's content update (see the content checklist in the launch plan).
- Form backend for `/api/contact` and `/api/support` (Cloudflare Pages Function with Turnstile).
- Security headers (`public/_headers`), redirects from old URLs (`public/_redirects`), social share image (`public/img/og-image.png`).
- Privacy policy and terms text from Enexe.

Until the form backend is live, the forms show the Enexe email and phone number if sending fails.
