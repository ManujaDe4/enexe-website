// Turns the editable data files in src/data/ into page HTML.
// A partial marks where a block goes with a comment such as <!--block:faq-->,
// or <!--block:cta:rental--> when the block takes a value.
import clients from '../data/clients.json';
import faq from '../data/faq.json';
import coverage from '../data/coverage.json';
import services from '../data/services.json';
import vendors from '../data/vendors.json';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// The hexagon button. kind: 'solid' (orange), 'line' (outline) or 'light' (outline on dark).
const HX = { solid: ['', '#E5502E', '#E5502E', '#fff'], line: [' o', 'none', '#2C7FA3', '#2C7FA3'], light: [' w', 'none', '#8FD0E4', '#8FD0E4'] };
export function button(kind, href, label) {
  const [cls, fill, stroke, arrow] = HX[kind];
  return `<a class="hx${cls}" href="${esc(href)}"><svg width="54" height="50" viewBox="0 0 56 52" aria-hidden="true"><polygon points="15,2 41,2 54,26 41,50 15,50 2,26" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/><path d="M24 31 L32 23 M26 23 L32 23 L32 29" stroke="${arrow}" stroke-width="1.9" fill="none" stroke-linecap="round"/></svg><span>${esc(label)}</span></a>`;
}

// Closing band on most pages. The topic is preselected in the contact form.
const cta = (topic) => `<section class="cta imgbg" style="--bg:url(/img/bg-city.webp)" data-sec><div class="wrap"><div class="ctain rv"><div><span class="eyb">Talk to Enexe</span><h2 class="l">Keep your infrastructure <em>running</em>, every day.</h2><p>Tell us about your systems and we will recommend the right mix of maintenance, migration, staffing or rental.</p></div><div class="btns">${button('solid', topic ? `/contact/?topic=${topic}` : '/contact/', 'Contact us')}${button('light', '/support/', 'Client support')}</div></div></div></section>`;

// Three cards for the services that follow this one in services.json.
function otherOfferings(id) {
  const i = services.findIndex((s) => s.id === id);
  const next = [1, 2, 3].map((n) => services[(i + n) % services.length]);
  return '<div class="grid3">' + next.map((s) => `<a class="card rv" href="${s.path}"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><img src="/img/${s.art}" alt="" width="600" height="420" loading="lazy"></a>`).join('') + '</div>';
}

const names = Object.fromEntries(clients.groups.flatMap((g) => g.clients.map((c) => [c.logo, c.name])));

function clientTabs() {
  const bar = clients.groups.map((g, i) => `<button type="button" role="tab" id="t-${g.id}" aria-controls="p-${g.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ' class="on"'} data-t="${g.id}">${esc(g.tab)}</button>`).join('');
  const panels = clients.groups.map((g, i) =>
    `<div class="tabp${i ? '' : ' on'}" role="tabpanel" id="p-${g.id}" aria-labelledby="t-${g.id}" tabindex="0" data-p="${g.id}"><div class="tph"><h3>${esc(g.heading)}</h3><p>${esc(g.intro)}</p></div><div class="lgrid">` +
    g.clients.map((c) => `<figure><img src="/img/cl/${c.logo}.png" alt="${esc(c.name)}" loading="lazy" class="lg-${c.logo}"><figcaption>${esc(c.name)}</figcaption></figure>`).join('') +
    '</div></div>').join('');
  return `<div class="tabs rv" data-tabs><div class="tabbar" role="tablist" aria-label="Clients by sector">${bar}</div>${panels}</div>`;
}

function clientMarquee() {
  const row = (logos, n) => {
    const one = (l, hidden) => `<span class="lg"${hidden ? ' aria-hidden="true"' : ''}><img src="/img/cl/${l}.png" alt="${hidden ? '' : esc(names[l] || l)}" class="lg-${l}"></span>`;
    // the list is drawn twice so the scroll loops without a gap
    return `<div class="lgm r${n}"><div class="lgt">${logos.map((l) => one(l, false)).join('')}${logos.map((l) => one(l, true)).join('')}</div></div>`;
  };
  return `<section class="logos" aria-label="Our clients"><div class="wrap lgh"><p>${esc(clients.home_title)}</p><a href="/about/clients/">See all clients →</a></div>${clients.home_rows.map((r, i) => row(r, i + 1)).join('')}</section>`;
}

const faqItems = (items, id, open) => '<div class="faq">' + items.map((x, i) => {
  const on = open && !i;
  return `<div class="qa${on ? ' open' : ''}"><h3 class="qh"><button type="button" class="q" id="${id}-q${i}" aria-expanded="${on}" aria-controls="${id}-a${i}">${esc(x.q)}<i aria-hidden="true">+</i></button></h3><div class="a" id="${id}-a${i}" role="region" aria-labelledby="${id}-q${i}"><div>${x.a}</div></div></div>`;
}).join('') + '</div>';

// Home page: the questions marked "home". FAQ page: every group.
const faqHome = () => faqItems(faq.groups.flatMap((g) => g.items).filter((x) => x.home), 'faq', true);
const faqAll = () => faq.groups.map((g, n) => `<section class="sec fq" id="${g.id}" data-sec><div class="wrap"><h2 class="l">${esc(g.title)}</h2>${faqItems(g.items, g.id, !n)}</div></section>`).join('');
export const faqSchema = () => faq.groups.flatMap((g) => g.items).map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }));

// Technology partner logos. arg: core, core-small, alliance or alliance-dark.
// Every logo gets about the same visible area, so wide and square marks look balanced.
function vendorLogos(arg) {
  const [set, look] = arg.split('-');
  const [area, maxW, maxH] = { small: [2100, 84, 38], dark: [1500, 72, 30] }[look] ?? [3300, 108, 50];
  const items = vendors.sets[set].map((id) => {
    const { name, ratio, symbol } = vendors.brands[id];
    if (!ratio) return `<li class="vt"><span>${esc(name)}</span></li>`;
    const w = Math.min(Math.sqrt(area * ratio), maxW, maxH * ratio);
    const img = (alt) => `<img src="/img/vendors/${id}.svg" alt="${alt}" width="${Math.round(w)}" height="${Math.round(w / ratio)}" loading="lazy">`;
    return look === 'dark' && !symbol ? `<li>${img(esc(name))}</li>` : `<li>${img('')}<span>${esc(name)}</span></li>`;
  }).join('');
  return `<ul class="vg ${look ?? ''}">${items}</ul>`;
}

// Spam check on the forms. The site key is public; set PUBLIC_TURNSTILE_SITE_KEY
// in the Cloudflare build settings. Without it (local work) the widget is left out.
const SITE_KEY = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY;
const turnstile = () => SITE_KEY
  ? `<div class="cf-turnstile" data-sitekey="${esc(SITE_KEY)}" data-theme="light" data-size="flexible"></div><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`
  : '';

const hubData = () => `<script type="application/json" id="hubdata">${JSON.stringify(coverage.hubs).replace(/</g, '\\u003c')}</script>`;

const year = () => String(new Date().getFullYear());

const BLOCKS = { 'client-tabs': clientTabs, 'client-marquee': clientMarquee, faq: faqHome, 'faq-all': faqAll, hubdata: hubData, turnstile, cta, vendors: vendorLogos, 'other-offerings': otherOfferings, year };

export function render(html) {
  return html.replace(/<!--block:([\w-]+)(?::([\w-]+))?-->/g, (m, k, arg) => (BLOCKS[k] ? BLOCKS[k](arg) : m));
}

export function plainText(html) {
  return html.replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
