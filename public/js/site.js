/* Enexe site behaviour: header, section rail, reveal, counters, FAQ, search, forms, tabs, map, logo slider. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hdr = $('#hdr'), rail = $('#rail'), fill = $('#fill'), menu = $('#menu'), main = $('#main');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* reveal + counters */
function count(el) {
  $$('[data-count]', el).forEach(b => {
    const end = +b.dataset.count; if (reduce) { b.textContent = end; return; }
    const start = end > 1000 ? end - 60 : 0, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(start + (end - start) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); count(e.target); } }), { threshold: .15 });
$$('.rv', main).forEach(el => io.observe(el));

/* section rail */
const secs = $$('[data-sec]', main);
secs.forEach((s, i) => {
  if (!s.id) s.id = 's' + (i + 1);
  const a = document.createElement('a'); a.href = '#' + s.id; a.textContent = String(i + 1).padStart(2, '0');
  const n = document.createElement('span'); n.className = 'sr'; n.textContent = ' ' + ($('h1,h2', s)?.textContent.trim() || 'Section'); a.appendChild(n);
  a.style.top = (i / Math.max(secs.length - 1, 1)) * 92 + '%';
  rail.appendChild(a);
});
const hero = $('.ghero', main);
const dark = $$('.ghero,.imgbg,.foot'), social = $$('.social a');
let menuShown = false; // the header turns dark while the mobile menu covers the page
function onScroll() {
  hdr.classList.toggle('sc', scrollY > 10);
  hdr.classList.toggle('dk', menuShown || !!hero && scrollY < hero.offsetHeight - 90);
  const max = document.documentElement.scrollHeight - innerHeight; fill.style.height = (max > 0 ? scrollY / max * 100 : 0) + '%';
  // side controls turn light while a dark section is behind them
  const zones = dark.map(d => d.getBoundingClientRect()).filter(r => r.bottom > 0 && r.top < innerHeight);
  $$('a', rail).concat(social).forEach(a => { const r = a.getBoundingClientRect(), y = r.top + r.height / 2; a.classList.toggle('lt', r.height > 0 && zones.some(z => z.top < y && z.bottom > y)); });
  let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) cur = i; });
  $$('a', rail).forEach((a, i) => { a.classList.toggle('on', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* FAQ accordion */
document.addEventListener('click', e => {
  const q = e.target.closest('.q'); if (!q) return;
  const qa = q.closest('.qa'), open = !qa.classList.contains('open');
  $$('.qa', qa.parentElement).forEach(x => { x.classList.remove('open'); $('.q', x).setAttribute('aria-expanded', 'false'); });
  if (open) { qa.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
});

/* mobile menu: the header stays usable (the burger becomes the close button), everything else goes inert */
const burger = $('#burger'), mnav = $('#mnav'), root = document.documentElement;
let menuOpen = false, menuTimer = 0;
const behind = () => [...document.body.children].filter(el => el !== hdr && el !== mnav && el.tagName !== 'SCRIPT');
// stop the page scrolling under an overlay, without a sideways jump when a classic scrollbar goes away
const hold = cls => { const bar = innerWidth - root.clientWidth; if (bar) document.body.style.paddingRight = hdr.style.paddingRight = bar + 'px'; root.classList.add(cls); };
const release = cls => { root.classList.remove(cls); document.body.style.paddingRight = hdr.style.paddingRight = ''; };
function setMenu(open, { focus = false, instant = false } = {}) {
  if (!mnav || open === menuOpen) return;
  menuOpen = open; clearTimeout(menuTimer);
  burger.setAttribute('aria-expanded', String(open));
  mnav.inert = !open; behind().forEach(el => { el.inert = open; });
  mnav.classList.toggle('now', instant);
  if (open) {
    hold('mopen'); mnav.scrollTop = 0; menuShown = true; onScroll();
  }
  mnav.classList.toggle('on', open);
  if (!open) {
    if (focus) burger.focus();
    const done = () => { release('mopen'); menuShown = false; onScroll(); document.dispatchEvent(new Event('mnav')); };
    if (instant || reduce) done(); else menuTimer = setTimeout(done, 380); // matches the slide in prod.css
  }
}
if (burger && mnav) {
  burger.addEventListener('click', () => setMenu(!menuOpen));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) setMenu(false, { focus: true }); });
  mnav.addEventListener('click', e => {
    const t = e.target.closest('button.mn-top');
    if (t) {
      const open = t.getAttribute('aria-expanded') !== 'true';
      $$('button.mn-top', mnav).forEach(b => { const on = b === t && open; b.setAttribute('aria-expanded', String(on)); b.parentElement.classList.toggle('open', on); });
      return;
    }
    const a = e.target.closest('a[aria-current="page"]'); // already here: just close and go to the top
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); setMenu(false, { focus: true }); scrollTo({ top: 0, behavior: 'instant' }); }
  });
  $('#sbtn')?.addEventListener('click', () => setMenu(false, { instant: true }));
  matchMedia('(min-width:1101px)').addEventListener('change', m => { if (m.matches) setMenu(false, { instant: true }); });
  addEventListener('pageshow', e => { if (e.persisted) setMenu(false, { instant: true }); });
}

/* search (index built at deploy time). A native dialog keeps focus inside and gives it back on close. */
const sbox = $('#sbox'), sq = $('#sq'), sres = $('#sres'), snum = $('#snum'), sbtn = $('#sbtn'); let idx = null;
async function find() {
  if (!idx) { try { const r = await fetch('/search.json'); if (!r.ok) throw 0; idx = await r.json(); } catch { sres.textContent = 'Search is not available right now. Please try again.'; return; } }
  const words = sq.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = idx.map(p => {
    const title = p.title.toLowerCase(), text = p.text.toLowerCase();
    if (!words.every(w => title.includes(w) || text.includes(w))) return null;
    return { p, score: words.filter(w => title.includes(w)).length };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
  sres.replaceChildren(...hits.map(({ p }) => {
    const a = document.createElement('a'); a.href = p.path;
    const b = document.createElement('b'); b.textContent = p.title;
    const t = document.createElement('small'); t.textContent = p.about;
    a.append(b, t); return a;
  }));
  if (!hits.length) sres.textContent = 'No pages match that search.';
  snum.textContent = words.length && hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') : '';
}
if (sbox && sbtn) {
  const close = () => sbox.close();
  sbtn.addEventListener('click', () => { if (sbox.open) return; sq.value = ''; sbox.showModal(); hold('sopen'); sq.focus(); find(); });
  sbox.addEventListener('close', () => { release('sopen'); sbtn.focus({ preventScroll: true }); });
  sbox.addEventListener('click', e => { if (e.target === sbox) close(); });
  $('#sx').addEventListener('click', close);
  sq.addEventListener('input', find);
  sq.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('a', sres)?.click(); } });
  // arrow keys move through the results
  sbox.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const list = [sq, ...$$('a', sres)], i = list.indexOf(document.activeElement), to = list[i + (e.key === 'ArrowDown' ? 1 : -1)];
    if (i >= 0 && to) { e.preventDefault(); to.focus(); }
  });
  addEventListener('pageshow', e => { if (e.persisted && sbox.open) close(); });
}

/* forms: validate on blur, then send to the form endpoint */
function wire(fid, wid, rules, again, endpoint, onok) {
  const f = document.getElementById(fid), w = document.getElementById(wid); if (!f) return;
  const fail = $('.fail', f), ok = $('.ok', w), btn = $('button[type=submit]', f);
  const mark = (el, m) => { const er = document.getElementById(el.id + '-e'); if (er) er.textContent = m; el.classList.toggle('bad', !!m); el.setAttribute('aria-invalid', String(!!m)); return !m; };
  const check = el => mark(el, rules[el.id](el.value.trim()));
  Object.keys(rules).forEach(id => { const el = document.getElementById(id); el.addEventListener('blur', () => { if (el.value) check(el); }); el.addEventListener('input', () => { if (el.classList.contains('bad')) check(el); }); });
  const link = (href, text) => { const a = document.createElement('a'); a.href = href; a.textContent = text; return a; };
  const failed = msg => fail.replaceChildren((msg || 'Sorry, your message could not be sent.') + ' You can also email ', link('mailto:info@enexepl.com', 'info@enexepl.com'), ' or call ', link('tel:+94115484648', '+94 11 548 4648'), '.');
  let busy = false;
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return;
    fail.replaceChildren();
    if (!Object.keys(rules).map(id => check(document.getElementById(id))).every(Boolean)) { $('.bad', f)?.focus(); return; }
    busy = true; btn.setAttribute('aria-disabled', 'true'); const label = $('span', btn), was = label.textContent; label.textContent = 'Sending…';
    try {
      const res = await fetch(endpoint, { method: 'POST', body: new FormData(f) });
      const d = await res.json().catch(() => ({}));
      if (res.status === 422 && d.errors) {
        // the server found a problem the browser check missed: show it on the field
        Object.entries(d.errors).forEach(([name, msg]) => { const el = f.elements[name]; if (el) mark(el, msg); });
        $('.bad', f)?.focus();
      } else if (res.ok) {
        onok && onok(d); f.reset(); w.classList.add('sent'); ok.focus();
      } else failed(res.status === 403 || res.status === 413 ? d.error : '');
    } catch { failed(); }
    finally { busy = false; btn.removeAttribute('aria-disabled'); label.textContent = was; const t = $('.cf-turnstile', f); if (t) window.turnstile?.reset(t); }
  });
  document.getElementById(again)?.addEventListener('click', () => { w.classList.remove('sent'); $('input', f).focus(); });
}
const req = n => v => v ? '' : n + ' is required.', mail = v => !v ? 'Email is required.' : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : 'Enter a valid email address.';
wire('cform', 'cwrap', { 'c-name': req('Name'), 'c-email': mail, 'c-phone': v => !v || /^[+\d][\d\s-]{6,}$/.test(v) ? '' : 'Enter a valid phone number.', 'c-msg': v => v.length >= 10 ? '' : 'Please write a short message (10 characters or more).' }, 'again', '/api/contact');
wire('sform', 'swrap', { 's-org': req('Organisation'), 's-email': mail, 's-msg': v => v.length >= 10 ? '' : 'Please describe the issue (10 characters or more).' }, 'again2', '/api/support', d => { const t = $('#tno'); if (t && d.ticket) t.textContent = d.ticket; });

/* links such as /contact/?topic=rental choose the topic for the visitor */
const topic = new URLSearchParams(location.search).get('topic'), tsel = $('#c-topic');
if (topic && tsel) { const o = [...tsel.options].find(x => x.dataset.k === topic); if (o) o.selected = true; }

/* sliding pill behind the top-level nav items */
const pill = $('#pill');
if (pill && menu) {
  const top = () => [...menu.children].filter(li => li !== pill).map(li => li.firstElementChild);
  const put = a => { if (!a) { pill.classList.remove('ready'); return; } const r = a.getBoundingClientRect(), m = menu.getBoundingClientRect(); pill.style.left = (r.left - m.left - 1) + 'px'; pill.style.width = r.width + 'px'; pill.classList.add('ready'); };
  const active = () => top().find(a => a.classList.contains('on'));
  top().forEach(a => a.parentElement.addEventListener('mouseenter', () => put(a)));
  menu.addEventListener('mouseleave', () => put(active()));
  addEventListener('resize', () => put(active()));
  document.fonts?.ready.then(() => put(active())); setTimeout(() => put(active()), 60);
}

/* tabs (one panel at a time) and filters (hide cards that do not match) */
$$('.tabs').forEach(box => {
  const btns = $$('.tabbar button', box), filter = box.hasAttribute('data-filter');
  const pick = b => {
    btns.forEach(x => { const on = x === b; x.classList.toggle('on', on); if (filter) x.setAttribute('aria-pressed', String(on)); else { x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; } });
    const t = b.dataset.t;
    if (filter) $$('.pc', box).forEach(c => c.classList.toggle('hide', t !== 'all' && c.dataset.g !== t));
    else $$('.tabp', box).forEach(p => p.classList.toggle('on', p.dataset.p === t));
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    if (!filter) b.addEventListener('keydown', e => {
      const to = { ArrowRight: (i + 1) % btns.length, ArrowLeft: (i - 1 + btns.length) % btns.length, Home: 0, End: btns.length - 1 }[e.key];
      if (to === undefined) return; e.preventDefault(); pick(btns[to]); btns[to].focus();
    });
  });
});

/* interactive Sri Lanka map */
const hd = $('#hubdata');
if (hd) {
  const data = JSON.parse(hd.textContent), byId = Object.fromEntries(data.map(h => [h.id, h]));
  $$('.mapsec').forEach(sec => {
    const svg = $('.slmap', sec), det = $('.mdet', sec), tip = $('.mtip', sec), mc = $('.mapc', sec);
    function pick(id) {
      const h = byId[id]; if (!h) return;
      [...$$('.mh', sec), ...$$('.pin', svg)].forEach(b => { const on = b.dataset.hub === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      $$('.dist', svg).forEach(d => d.classList.toggle('cov', d.dataset.h === id));
      $$('.scp', svg).forEach(c => c.classList.toggle('cov', c.dataset.h === id));
      det.innerHTML = ''; const s = document.createElement('span'); s.className = 'eyb'; s.textContent = h.r;
      const n = document.createElement('h3'); n.textContent = h.n; const p = document.createElement('p'); p.textContent = h.t;
      const l = document.createElement('small'); l.className = 'dl2'; l.textContent = h.sc + ' service centre' + (h.sc === 1 ? '' : 's') + ' in this region · Nearest districts: ' + h.d.join(', ');
      det.append(s, n, p, l); det.classList.remove('fx'); void det.offsetWidth; det.classList.add('fx');
    }
    const tipAt = (e, t) => { const r = mc.getBoundingClientRect(); tip.textContent = t; tip.style.left = (e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px'; tip.classList.add('on'); };
    $$('.mh', sec).forEach(b => b.addEventListener('click', () => pick(b.dataset.hub)));
    $$('.pin', svg).forEach(p => { p.addEventListener('click', () => pick(p.dataset.hub)); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p.dataset.hub); } }); });
    $$('.scp', svg).forEach(c => { c.addEventListener('mousemove', e => { e.stopPropagation(); tipAt(e, 'Service centre · ' + c.dataset.d + ' district'); }); c.addEventListener('mouseleave', () => tip.classList.remove('on')); c.addEventListener('click', () => pick(c.dataset.h)); });
    $$('.dist', svg).forEach(d => { d.addEventListener('mousemove', e => tipAt(e, d.dataset.d + ' district · nearest hub: ' + byId[d.dataset.h].n)); d.addEventListener('mouseleave', () => tip.classList.remove('on')); d.addEventListener('click', () => pick(d.dataset.h)); });
    $$('.mfilt button', sec).forEach(b => b.addEventListener('click', () => {
      $$('.mfilt button', sec).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      const f = b.dataset.f; svg.classList.toggle('nolinks', f === 'sc');
      $$('.pin', svg).forEach(p => { p.classList.toggle('dim', f === 'sc'); p.setAttribute('tabindex', f === 'sc' ? '-1' : '0'); }); $$('.scp', svg).forEach(c => c.classList.toggle('dim', f === 'hubs'));
    }));
    pick('colombo');
  });
}
})();
