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
  a.style.top = (i / Math.max(secs.length - 1, 1)) * 92 + '%'; a.setAttribute('aria-label', 'Section ' + (i + 1));
  rail.appendChild(a);
});
const hero = $('.ghero', main);
let menuShown = false; // the header turns dark while the mobile menu covers the page
function onScroll() {
  hdr.classList.toggle('sc', scrollY > 10);
  hdr.classList.toggle('dk', menuShown || !!hero && scrollY < hero.offsetHeight - 90);
  const max = document.documentElement.scrollHeight - innerHeight; fill.style.height = (max > 0 ? scrollY / max * 100 : 0) + '%';
  let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) cur = i; });
  $$('a', rail).forEach((a, i) => a.classList.toggle('on', i === cur));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* FAQ accordion */
document.addEventListener('click', e => {
  const q = e.target.closest('.q'); if (!q) return;
  const qa = q.parentElement, open = !qa.classList.contains('open');
  $$('.qa', qa.parentElement).forEach(x => { x.classList.remove('open'); $('.q', x).setAttribute('aria-expanded', 'false'); });
  if (open) { qa.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
});
$$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

/* mobile menu: the header stays usable (the burger becomes the close button), everything else goes inert */
const burger = $('#burger'), mnav = $('#mnav'), root = document.documentElement;
let menuOpen = false, menuTimer = 0;
const behind = () => [...document.body.children].filter(el => el !== hdr && el !== mnav && el.tagName !== 'SCRIPT');
function setMenu(open, { focus = false, instant = false } = {}) {
  if (!mnav || open === menuOpen) return;
  menuOpen = open; clearTimeout(menuTimer);
  burger.setAttribute('aria-expanded', String(open));
  mnav.inert = !open; behind().forEach(el => { el.inert = open; });
  mnav.classList.toggle('now', instant);
  if (open) {
    const bar = innerWidth - root.clientWidth; // keep the page from shifting when a classic scrollbar goes away
    if (bar) document.body.style.paddingRight = hdr.style.paddingRight = bar + 'px';
    root.classList.add('mopen'); mnav.scrollTop = 0; menuShown = true; onScroll();
  }
  mnav.classList.toggle('on', open);
  if (!open) {
    if (focus) burger.focus();
    const done = () => { root.classList.remove('mopen'); document.body.style.paddingRight = hdr.style.paddingRight = ''; menuShown = false; onScroll(); document.dispatchEvent(new Event('mnav')); };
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

/* search (index built at deploy time) */
const sbox = $('#sbox'), sq = $('#sq'), sres = $('#sres'); let idx = null;
async function find() {
  if (!idx) { try { idx = await (await fetch('/search.json')).json(); } catch { idx = []; } }
  const q = sq.value.trim().toLowerCase();
  const r = q ? idx.filter(p => p.text.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)) : idx;
  sres.innerHTML = '';
  r.slice(0, 8).forEach(p => {
    const a = document.createElement('a'); a.href = p.path;
    const b = document.createElement('b'); b.textContent = p.title;
    const s = document.createElement('small'); const i = q ? p.text.toLowerCase().indexOf(q) : -1;
    s.textContent = i >= 0 ? '…' + p.text.slice(Math.max(0, i - 50), i + 90) + '…' : p.text.slice(0, 110) + '…';
    a.append(b, s); sres.appendChild(a);
  });
  if (!r.length) sres.textContent = 'No pages match that search.';
}
$('#sbtn')?.addEventListener('click', () => { sbox.classList.add('on'); sq.value = ''; find(); sq.focus(); });
sq?.addEventListener('input', find);
sbox?.addEventListener('click', e => { if (e.target === sbox) sbox.classList.remove('on'); });
addEventListener('keydown', e => { if (e.key === 'Escape') sbox?.classList.remove('on'); });

/* forms: validate on blur, then send to the form endpoint */
function wire(fid, wid, rules, again, endpoint, onok) {
  const f = document.getElementById(fid), w = document.getElementById(wid); if (!f) return;
  const check = el => { const r = rules[el.id]; if (!r) return true; const m = r(el.value.trim()); const er = el.nextElementSibling; if (er) er.textContent = m || ''; el.classList.toggle('bad', !!m); el.setAttribute('aria-invalid', String(!!m)); return !m; };
  Object.keys(rules).forEach(id => { const el = document.getElementById(id); if (!el) return; el.addEventListener('blur', () => check(el)); el.addEventListener('input', () => { if (el.classList.contains('bad')) check(el); }); });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(id => check(document.getElementById(id))).every(Boolean);
    if (!ok) { $('.bad', f)?.focus(); return; }
    const btn = $('button[type=submit],.hx', f); btn?.setAttribute('disabled', '');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: new FormData(f) });
      const d = await res.json().catch(() => ({}));
      if (res.status === 422 && d.errors) {
        // the server found a problem the browser check missed: show it on the field
        Object.entries(d.errors).forEach(([name, msg]) => { const el = f.elements[name]; if (!el) return; el.classList.add('bad'); el.setAttribute('aria-invalid', 'true'); const er = el.nextElementSibling; if (er) er.textContent = msg; });
        $('.bad', f)?.focus(); return;
      }
      if (!res.ok) throw new Error(d.error || res.status);
      onok && onok(d);
      w.classList.add('sent'); f.reset();
    } catch { alert('Sorry, your message could not be sent. Please email info@enexepl.com or call +94 11 548 4648.'); }
    finally { btn?.removeAttribute('disabled'); window.turnstile?.reset($('.cf-turnstile', f) || undefined); }
  });
  document.getElementById(again)?.addEventListener('click', () => w.classList.remove('sent'));
}
const req = n => v => v ? '' : n + ' is required.', mail = v => !v ? 'Email is required.' : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : 'Enter a valid email address.';
wire('cform', 'cwrap', { 'c-name': req('Name'), 'c-email': mail, 'c-phone': v => !v || /^[+\d][\d\s-]{6,}$/.test(v) ? '' : 'Enter a valid phone number.', 'c-msg': v => v.length >= 10 ? '' : 'Please write a short message (10 characters or more).' }, 'again', '/api/contact');
wire('sform', 'swrap', { 's-org': req('Organisation'), 's-email': mail, 's-msg': v => v.length >= 10 ? '' : 'Please describe the issue (10 characters or more).' }, 'again2', '/api/support', d => { const t = $('#tno'); if (t && d.ticket) t.textContent = d.ticket; });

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

/* tabs and filters */
document.addEventListener('click', e => {
  const b = e.target.closest('.tabbar button'); if (!b) return;
  const box = b.closest('.tabs'); $$('.tabbar button', box).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); });
  if (box.hasAttribute('data-filter')) { const t = b.dataset.t; $$('.pc', box).forEach(c => c.classList.toggle('hide', t !== 'all' && c.dataset.g !== t)); }
  else $$('.tabp', box).forEach(p => p.classList.toggle('on', p.dataset.p === b.dataset.t));
});

/* interactive Sri Lanka map */
const hd = $('#hubdata');
if (hd) {
  const data = JSON.parse(hd.textContent), byId = Object.fromEntries(data.map(h => [h.id, h]));
  $$('.mapsec').forEach(sec => {
    const svg = $('.slmap', sec), det = $('.mdet', sec), tip = $('.mtip', sec), mc = $('.mapc', sec);
    function pick(id) {
      const h = byId[id]; if (!h) return;
      $$('.mh', sec).forEach(b => b.classList.toggle('on', b.dataset.hub === id));
      $$('.pin', svg).forEach(p => p.classList.toggle('on', p.dataset.hub === id));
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
      $$('.mfilt button', sec).forEach(x => x.classList.toggle('on', x === b));
      const f = b.dataset.f; svg.classList.toggle('nolinks', f === 'sc');
      $$('.pin', svg).forEach(p => p.classList.toggle('dim', f === 'sc')); $$('.scp', svg).forEach(c => c.classList.toggle('dim', f === 'hubs'));
    }));
    pick('colombo');
  });
}
})();
