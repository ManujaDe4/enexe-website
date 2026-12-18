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
| `functions/api/contact.js`, `support.js` | Form endpoints (Cloudflare Pages Functions) |
| `lib/forms.js` | Form checks, spam check and email sending |
| `public/_headers` | Security headers and caching |
| `public/_redirects` | Redirects from old URLs (list to be confirmed) |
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

## Hosting on Cloudflare Pages

The site is hosted on Cloudflare Pages, connected to this repository. Every push to `main` updates the live site, and every other branch gets its own preview link.

### First-time setup

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Go to **Workers & Pages > Create application > Pages > Connect to Git**, and pick `enexe-website`.
3. Build settings: framework preset **Astro**, build command `npm run build`, output directory `dist`.
4. Turnstile (spam check): in **Turnstile > Add widget**, add the hostnames (`<project>.pages.dev`, then `www.enexepl.com`). Copy the site key and the secret key.
5. In the Pages project, **Settings > Variables and secrets**, add:

| Name | Type | Value |
| --- | --- | --- |
| `PUBLIC_TURNSTILE_SITE_KEY` | Text | Turnstile site key (used at build time) |
| `TURNSTILE_SECRET` | Secret | Turnstile secret key |
| `RESEND_API_KEY` | Secret | API key from [resend.com](https://resend.com), after verifying the sending domain |
| `FORM_TO` | Text | Inbox for contact messages (to be confirmed) |
| `SUPPORT_TO` | Text | Inbox for support requests (optional, defaults to `FORM_TO`) |
| `FORM_FROM` | Text | Sender, for example `Enexe website <web@enexepl.com>` |

6. Redeploy so the build picks up the site key.
7. Optional: **Web Analytics** for the project (no cookies; already allowed by the security headers).

Until the variables are set, the forms answer "not set up yet" and visitors see the Enexe email and phone number instead.

### Going live on www.enexepl.com

Add the custom domain under the Pages project's **Custom domains** tab and follow the DNS steps it shows. This needs access to the enexepl.com DNS, and is planned for launch week.

### Testing the forms locally

Create `.dev.vars` (ignored by git) with the variables above. Cloudflare's test keys always pass: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`. Then:

```bash
npm run build
npx wrangler pages dev dist
```

## Still to do before launch

- Apply the CTO's content update (see the content checklist in the launch plan).
- Connect Cloudflare and set the form variables (see above).
- Redirects from old URLs (`public/_redirects`) and the social share image (`public/img/og-image.png`).
- Privacy policy and terms text from Enexe.

Until the form backend is live, the forms show the Enexe email and phone number if sending fails.
