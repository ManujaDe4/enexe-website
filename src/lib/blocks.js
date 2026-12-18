// Turns the editable data files in src/data/ into page HTML.
// A partial marks where a block goes with a comment such as <!--block:faq-->.
import clients from '../data/clients.json';
import faq from '../data/faq.json';
import coverage from '../data/coverage.json';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const names = Object.fromEntries(clients.groups.flatMap((g) => g.clients.map((c) => [c.logo, c.name])));

function clientTabs() {
  const bar = clients.groups.map((g, i) => `<button${i ? '' : ' class="on"'} data-t="${g.id}">${esc(g.tab)}</button>`).join('');
  const panels = clients.groups.map((g, i) =>
    `<div class="tabp${i ? '' : ' on'}" data-p="${g.id}"><div class="tph"><h3>${esc(g.heading)}</h3><p>${esc(g.intro)}</p></div><div class="lgrid">` +
    g.clients.map((c) => `<figure><img src="/img/cl/${c.logo}.png" alt="${esc(c.name)}" loading="lazy" class="lg-${c.logo}"><figcaption>${esc(c.name)}</figcaption></figure>`).join('') +
    '</div></div>').join('');
  return `<div class="tabs rv" data-tabs><div class="tabbar">${bar}</div>${panels}</div>`;
}

function clientMarquee() {
  const row = (logos, n) => {
    const one = (l, hidden) => `<span class="lg"${hidden ? ' aria-hidden="true"' : ''}><img src="/img/cl/${l}.png" alt="${hidden ? '' : esc(names[l] || l)}" class="lg-${l}"></span>`;
    // the list is drawn twice so the scroll loops without a gap
    return `<div class="lgm r${n}"><div class="lgt">${logos.map((l) => one(l, false)).join('')}${logos.map((l) => one(l, true)).join('')}</div></div>`;
  };
  return `<section class="logos" aria-label="Our clients"><div class="wrap lgh"><p>${esc(clients.home_title)}</p><a href="/about/clients/">See all clients →</a></div>${clients.home_rows.map((r, i) => row(r, i + 1)).join('')}</section>`;
}

function faqList() {
  return '<div class="faq">' + faq.items.map((x, i) =>
    `<div class="qa${i ? '' : ' open'}"><button class="q" aria-expanded="${i ? 'false' : 'true'}">${esc(x.q)}<i>+</i></button><div class="a"><div>${x.a}</div></div></div>`).join('') + '</div>';
}

// Spam check on the forms. The site key is public; set PUBLIC_TURNSTILE_SITE_KEY
// in the Cloudflare build settings. Without it (local work) the widget is left out.
const SITE_KEY = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY;
const turnstile = () => SITE_KEY
  ? `<div class="cf-turnstile" data-sitekey="${esc(SITE_KEY)}" data-theme="light" data-size="flexible"></div><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`
  : '';

const hubData = () => `<script type="application/json" id="hubdata">${JSON.stringify(coverage.hubs).replace(/</g, '\\u003c')}</script>`;

const BLOCKS = { 'client-tabs': clientTabs, 'client-marquee': clientMarquee, faq: faqList, hubdata: hubData, turnstile };

export function render(html) {
  return html.replace(/<!--block:([\w-]+)-->/g, (m, k) => (BLOCKS[k] ? BLOCKS[k]() : m));
}

export function plainText(html) {
  return html.replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
