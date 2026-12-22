# Enexe website

The public website for Enexe (Private) Limited, www.enexepl.com.

Built with [Astro](https://astro.build) as a fully static site. Every page is plain HTML and CSS, with one small script (`public/js/site.js`) for the menus, search, forms, tabs and the coverage map.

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
| `worker/index.js`, `wrangler.jsonc` | Cloudflare Worker: sends /api/contact and /api/support to the form handler |
| `lib/forms.js` | Form checks, spam check and email sending |
| `src/scripts/globe3d.js`, `globe2d.js` | Rotating hero globe: three.js, or a 2D canvas version when WebGL is missing (test with `/?globe=2d`). Dots: `public/img/globe-dots.bin`, made by `tools/make-globe-dots.mjs`; still image: `public/img/globe-hex.webp` |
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

## Hosting on Cloudflare

The site runs as a Cloudflare Worker named `enexe-website`, connected to this repository with Workers Builds. Every push to `main` updates the live site. The settings are in `wrangler.jsonc`: Cloudflare serves the pages in `dist/` directly, and only `/api/*` runs the code in `worker/index.js`.

Dashboard build settings (Workers & Pages > enexe-website > Settings > Build): build command `npm run build`, deploy command `npx wrangler deploy`.

### Turning on the forms

1. **Turnstile** (spam check): in the Cloudflare dashboard, **Turnstile > Add widget**. Add the hostnames (the `workers.dev` address now, `www.enexepl.com` at launch). Copy the site key and secret key.
2. **Build variable** (Settings > Build > Variables and secrets): `PUBLIC_TURNSTILE_SITE_KEY` = the Turnstile site key. It is read when the site is built.
3. **Runtime variables** (Settings > Variables and secrets):

| Name | Type | Value |
| --- | --- | --- |
| `TURNSTILE_SECRET` | Secret | Turnstile secret key |
| `RESEND_API_KEY` | Secret | API key from [resend.com](https://resend.com), after verifying the sending domain |
| `FORM_TO` | Text | Inbox for contact messages (to be confirmed) |
| `SUPPORT_TO` | Text | Inbox for support requests (optional, defaults to `FORM_TO`) |
| `FORM_FROM` | Text | Sender, for example `Enexe website <web@enexepl.com>` |

4. Run a new deploy so the build picks up the site key.

Until these are set, the forms answer "not set up yet" and visitors see the Enexe email and phone number instead.

### Going live on www.enexepl.com

Add `www.enexepl.com` under the Worker's **Settings > Domains & Routes** and follow the DNS steps it shows. This needs the enexepl.com DNS, and is planned for launch week. After that, turn off the `workers.dev` address there so search engines only see the real domain.

### Testing the forms locally

Create `.dev.vars` (ignored by git) with the variables above. Cloudflare's test keys always pass: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`. Then:

```bash
npm run build
npx wrangler dev
```

## Still to do before launch

- Apply the CTO's content update (see the content checklist in the launch plan).
- Set the form variables (see above).
- Redirects from old URLs (`public/_redirects`) and the social share image (`public/img/og-image.png`).
- Privacy policy and terms text from Enexe.

Until the form backend is live, the forms show the Enexe email and phone number if sending fails.
