"""One-time import: split the approved single-page prototype (index.html) into
per-page partials for the Astro site. Re-run only while the prototype is still
the source of truth; after that, edit src/ directly.
usage: python3 tools/import_prototype.py /path/to/prototype
"""
import re, sys, json, shutil, os, html as H
P = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(P, 'index.html'), encoding='utf-8').read()
ROUTES = {'home': '/', 'about': '/about/', 'workplace': '/about/people/', 'coverage': '/about/coverage/',
          'clients': '/about/clients/', 'alliance': '/about/alliance/', 'policies': '/about/policies/',
          'offerings': '/offerings/', 'management': '/offerings/infrastructure-management/',
          'migrations': '/offerings/infrastructure-migrations/', 'staffing': '/offerings/it-staffing/',
          'rental': '/offerings/equipment-rental/', 'support': '/support/', 'contact': '/contact/'}
COPY = {
    'Thank you, your message is ready.': 'Thank you, your message has been sent.',
    'This is a prototype, so nothing was sent. On the live site, the team will reply from info@enexepl.com': 'Our team will reply from info@enexepl.com',
    'This is a prototype, so no ticket was created. On the live site, the request goes to the Enexe helpdesk': 'The Enexe helpdesk has your request and will respond according to your SLA',
    'Concept prototype for review. Content from enexepl.com and the Enexe demo site. Map: svg-maps (CC BY 4.0).': 'Map: svg-maps (CC BY 4.0).',
}
def fix(s):
    s = re.sub(r'href="#([a-z]+)"', lambda m: f'href="{ROUTES.get(m.group(1), "#" + m.group(1))}"', s)
    s = re.sub(r'(src|href)="img/', r'\1="/img/', s)
    s = s.replace('url(img/', 'url(/img/')
    s = re.sub(r'\?v=2', '', s)
    # production wording in place of prototype notes
    for a, b in COPY.items():
        s = s.replace(a, b)
    return s
def grab(pat):
    m = re.search(pat, src, re.S); assert m, pat; return m.group(0)
out = os.path.join(ROOT, 'src', 'partials'); os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'header.html'), 'w').write(fix(grab(r'<header class="hdr".*?</header>')))
open(os.path.join(out, 'social.html'), 'w').write(fix(grab(r'<nav class="social".*?</nav>')))
open(os.path.join(out, 'footer.html'), 'w').write(fix(grab(r'<footer class="foot">.*?</footer>')))
open(os.path.join(out, 'search.html'), 'w').write(fix(grab(r'<div class="sbox".*?</div></div>')))
hub = re.search(r'<script type="application/json" id="hubdata">(.*?)</script>', src, re.S)
pages = []
for m in re.finditer(r'<main class="view" id="v-([a-z]+)" data-view="[a-z]+" data-title="([^"]*)">(.*?)</main>', src, re.S):
    k, title, body = m.group(1), H.unescape(m.group(2)), fix(m.group(3))
    body = re.sub(r'<script type="application/json" id="hubdata">.*?</script>', '', body, flags=re.S)
    if hub and 'mapsec' in body: body += f'<script type="application/json" id="hubdata">{hub.group(1)}</script>'
    open(os.path.join(out, f'{k}.html'), 'w').write(body)
    txt = re.sub(r'<script.*?</script>|<[^>]+>', ' ', body, flags=re.S); txt = H.unescape(re.sub(r'\s+', ' ', txt)).strip()
    sub = re.search(r'<p>(.*?)</p>', body, re.S)
    desc = H.unescape(re.sub(r'<[^>]+>', '', sub.group(1))).strip() if sub else ''
    pages.append({'key': k, 'path': ROUTES[k], 'title': title, 'description': desc[:158], 'text': txt[:4000]})
json.dump(pages, open(os.path.join(ROOT, 'src', 'data', 'pages.json'), 'w'), indent=1, ensure_ascii=False)
pub = os.path.join(ROOT, 'public'); os.makedirs(pub, exist_ok=True)
if os.path.exists(os.path.join(pub, 'img')): shutil.rmtree(os.path.join(pub, 'img'))
shutil.copytree(os.path.join(P, 'img'), os.path.join(pub, 'img'), ignore=shutil.ignore_patterns('logo.png', 'logo-white.png'))
os.makedirs(os.path.join(pub, 'css'), exist_ok=True)
for c in ['site.css', 'hero.css', 'clients.css', 'typo.css']:
    s = open(os.path.join(P, c)).read().replace('url(img/', 'url(/img/').replace('?v=2', '')
    open(os.path.join(pub, 'css', c), 'w').write(s)
print('pages', [p['key'] for p in pages], 'hub', bool(hub))
