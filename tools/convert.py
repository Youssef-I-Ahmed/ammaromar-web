import re, base64, hashlib, json, os, sys
from html.parser import HTMLParser

SRC = sys.argv[1]; OUT = sys.argv[2]
s = open(SRC, encoding='utf-8').read()
os.makedirs(f'{OUT}/public/assets', exist_ok=True)
os.makedirs(f'{OUT}/public/fonts', exist_ok=True)

EXT = {'svg+xml': 'svg', 'webp': 'webp', 'png': 'png', 'jpeg': 'jpg', 'gif': 'gif'}
# 1. named assets
amap_src = re.search(r'window\.__AO_ASSETS__ = (\{.*?\});', s, re.S).group(1)
amap = json.loads(amap_src)
uri2path = {}
for name, uri in amap.items():
    m = re.match(r'data:([^;,]+)(;base64)?,(.*)', uri, re.S)
    data = base64.b64decode(m.group(3)) if m.group(2) else __import__('urllib.parse').parse.unquote(m.group(3)).encode()
    open(f'{OUT}/public/assets/{name}', 'wb').write(data)
    uri2path[uri] = f'/assets/{name}'
# 2. fonts
css_m = re.search(r'<style>(.*?)</style>', s, re.S)
css = css_m.group(1)
def font_repl(m):
    block = m.group(0)
    fam = re.search(r'font-family: "([^"]+)"', block).group(1)
    w = re.search(r'font-weight: (\d+)', block).group(1)
    b64 = re.search(r'data:font/woff2;base64,([A-Za-z0-9+/=]+)', block).group(1)
    fn = f'{fam.lower()}-{w}.woff2'
    open(f'{OUT}/public/fonts/{fn}', 'wb').write(base64.b64decode(b64))
    return re.sub(r'url\(data:font/woff2;base64,[A-Za-z0-9+/=]+\)', f'url("/fonts/{fn}")', block)
css = re.sub(r'@font-face\s*\{.*?\}', font_repl, css, flags=re.S)
# 3. other inline images
def inline_img(uri):
    if uri in uri2path: return uri2path[uri]
    m = re.match(r'data:image/([^;,]+);base64,(.*)', uri, re.S)
    data = base64.b64decode(m.group(2))
    h = hashlib.sha1(data).hexdigest()[:10]
    name = f'bg-{h}.{EXT.get(m.group(1), "bin")}'
    open(f'{OUT}/public/assets/{name}', 'wb').write(data)
    uri2path[uri] = f'/assets/{name}'
    return uri2path[uri]
DATA_RE = re.compile(r'data:image/[a-z+]+;base64,[A-Za-z0-9+/=]+')
css = DATA_RE.sub(lambda m: inline_img(m.group(0)), css)
open(f'{OUT}/app/site.css', 'w').write(css.strip() + '\n')

# 4. pages
pages = re.findall(r'(<div class="ao-site[^>]*>.*?)(?=<div class="ao-site|<script>)', s, re.S)

ROUTES = {'home': '/', 'about': '/about', 'story': '/story', 'companies': '/companies', 'offerings': '/offerings', 'contact': '/contact'}
import importlib.util as _iu
_spec = _iu.spec_from_file_location('ar', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ar.py'))
_ar = _iu.module_from_spec(_spec); _spec.loader.exec_module(_ar)
LANG = 'en'
def TR(t):
    if LANG != 'ar' or not t.strip(): return t
    k = t.strip()
    if k in _ar.AR:
        lead = t[:len(t) - len(t.lstrip())]; trail = t[len(t.rstrip()):]
        return lead + _ar.AR[k] + trail
    return t
def P(path):
    if LANG != 'ar': return path
    return '/ar' + ('' if path == '/' else path) if not path.startswith('/ar') else path
def map_href(h):
    if not h.startswith('#') or h == '#': return h
    key = h[1:]
    if key in ROUTES: return P(ROUTES[key])
    if key.startswith('companies-'): return P('/companies') + '#' + key[len('companies-'):]
    return h

ATTR = {'class': 'className', 'for': 'htmlFor', 'tabindex': 'tabIndex', 'autocomplete': 'autoComplete', 'readonly': 'readOnly',
        'srcset': 'srcSet', 'maxlength': 'maxLength', 'viewbox': 'viewBox', 'crossorigin': 'crossOrigin', 'enctype': 'encType',
        'novalidate': 'noValidate', 'colspan': 'colSpan', 'rowspan': 'rowSpan', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink',
        'fetchpriority': 'fetchPriority', 'playsinline': 'playsInline', 'autoplay': 'autoPlay', 'inputmode': 'inputMode', 'spellcheck': 'spellCheck'}
BOOL = {'hidden', 'required', 'disabled', 'checked', 'readonly', 'novalidate', 'autoplay', 'muted', 'loop', 'playsinline', 'multiple', 'selected'}
VOID = {'img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'area', 'col', 'wbr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'stop', 'use'}
SVG_HYPHEN_KEEP = ('data-', 'aria-')

def camel(n):
    return re.sub(r'-([a-z])', lambda m: m.group(1).upper(), n)

def style_obj(st):
    st = DATA_RE.sub(lambda m: inline_img(m.group(0)), st)
    parts = []; buf = ''; depth = 0; q = None
    for ch in st:
        if q:
            buf += ch
            if ch == q: q = None
            continue
        if ch in '\'"': q = ch
        elif ch == '(': depth += 1
        elif ch == ')': depth -= 1
        if ch == ';' and depth == 0:
            parts.append(buf); buf = ''; continue
        buf += ch
    parts.append(buf)
    items = []
    for p in parts:
        if ':' not in p or not p.strip(): continue
        k, v = p.split(':', 1); k = k.strip(); v = v.strip()
        if k.startswith('--'): key = json.dumps(k)
        else:
            key = camel(k.lower())
            if key.startswith('webkit'): key = 'W' + key[1:]
        if LANG == 'ar':
            if key == 'letterSpacing': continue
            # Chrome justifies Arabic by breaking letter joins; use natural right alignment instead
            if key == 'textAlign' and v == 'justify': v = 'start'
        items.append(f'{key}: {json.dumps(v, ensure_ascii=False)}')
    return '{{' + ', '.join(items) + '}}'

def esc_text(t):
    return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('{', '&#123;').replace('}', '&#125;')

class Conv(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []; self.top_hint = 0; self.astack = []; self.uses_link = False; self.stack = []; self.retag = []; self.h1_done = False
    def attrs(self, tag, attrs):
        res = []
        for k, v in attrs:
            lk = k.lower()
            if lk == 'style':
                if v and v.strip(): res.append('style=' + style_obj(v))
                continue
            name = ATTR.get(lk)
            if not name:
                if lk.startswith(SVG_HYPHEN_KEEP) or '-' not in lk: name = k if lk.startswith(SVG_HYPHEN_KEEP) else (k if tag in ('svg','path','g','circle','rect','defs','line','polyline','polygon','ellipse','stop','use','lineargradient','clippath','mask','text','tspan') else lk)
                else: name = camel(lk)
            if v is None:
                if lk in BOOL or name in ('readOnly','noValidate','autoPlay','playsInline'):
                    res.append(name)
                elif lk.startswith('data-'):
                    res.append(f'{name}=""')
                else:
                    res.append(name)
                continue
            if lk == 'hidden': res.append('hidden'); continue
            if lk in BOOL: res.append(name); continue
            if lk == 'href' and tag == 'a': v = map_href(v)
            if lk in ('alt', 'aria-label', 'data-name', 'data-tag', 'placeholder'): v = TR(v)
            if lk == 'src' or lk == 'href': v = DATA_RE.sub(lambda m: inline_img(m.group(0)), v)
            if lk in ('rows', 'tabindex', 'maxlength') and v.lstrip('-').isdigit(): res.append(f'{name}={{{v}}}'); continue
            v = v.replace('&amp;', '&').replace('&quot;', '"').replace('&#39;', "'")
            res.append(f'{name}={json.dumps(v, ensure_ascii=False)}')
        return res
    def handle_starttag(self, tag, attrs, selfclose=False):
        attrs = list(attrs)
        d0 = dict(attrs)
        src_tag = tag
        if tag == 'div' and 'data-tw' in d0:
            tag = 'h1' if not self.h1_done else 'h2'
            self.h1_done = True
        if tag == 'img' and 'data-ao-hero' in d0 and not d0.get('alt'):
            attrs = [(k, 'Dr. Ammar Omar' if k == 'alt' else v) for k, v in attrs]
        if tag == 'img' and 'loading' not in d0:
            m = re.search(r'top:calc\(([-\d.]+) \* var\(--u\)\)', d0.get('style') or '')
            if 'data-ao-hero' in d0:
                attrs.append(('fetchpriority', 'high'))
            elif m and float(m.group(1)) > 700 and 'height:calc' in (d0.get('style') or ''):
                attrs.append(('loading', 'lazy'))
        if tag == 'img' and d0.get('alt'):
            self.last_alt = d0['alt']
        if tag == 'a' and 'aria-label' not in d0 and getattr(self, 'last_alt', None) and (d0.get('href') or '').startswith('#companies-'):
            attrs.append(('aria-label', ('اقرأ المزيد عن ' if LANG == 'ar' else 'Read more about ') + self.last_alt))
        if tag == 'img':
            d = dict(attrs)
            if 'data-a' in d and 'src' not in d:
                attrs.insert(0, ('src', '/assets/' + d['data-a']))
        a = self.attrs(tag, attrs)
        tagname = {'lineargradient': 'linearGradient', 'clippath': 'clipPath', 'radialgradient': 'radialGradient', 'feGaussianBlur': 'feGaussianBlur'}.get(tag, tag)
        if tag == 'a':
            href = map_href(dict(attrs).get('href') or '')
            internal = href.startswith('/') and not selfclose
            if internal:
                tagname = 'Link'; self.uses_link = True
                a.append('prefetch={false}')
                a = [x for x in a if not x.startswith('target=')]
            self.astack.append(tagname)
        s = '<' + tagname + (' ' + ' '.join(a) if a else '')
        if tag in ('img','input','br','hr','meta','link','source','wbr') or selfclose:
            s += ' />'
            if tag == 'a' and selfclose: self.astack.pop()
        else:
            s += '>'
            self.stack.append((src_tag, tag))
        self.out.append(s)
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs, selfclose=True)
    def handle_endtag(self, tag):
        if tag in ('img','input','br','hr','meta','link','source','wbr'): return
        if tag not in [x[0] for x in self.stack]:
            print('  dropped stray </%s>' % tag); return
        while self.stack:
            t, outname = self.stack.pop()
            tagname = {'lineargradient': 'linearGradient', 'clippath': 'clipPath', 'radialgradient': 'radialGradient'}.get(outname, outname)
            if outname == 'a': tagname = self.astack.pop()
            self.out.append(f'</{tagname}>')
            if t == tag: break
            print('  auto-closed <%s>' % t)
    def handle_data(self, d):
        d = TR(d)
        # JSX collapses newlines and edge whitespace; the design relies on them (white-space: pre-line), so keep them literally
        if '\n' in d or d != d.strip() or not d.strip():
            if d: self.out.append('{' + json.dumps(d, ensure_ascii=False) + '}')
        else:
            self.out.append(esc_text(d))
    def handle_entityref(self, n): self.out.append(f'&{n};')
    def handle_charref(self, n): self.out.append(f'&#{n};')
    def handle_comment(self, d): pass

LAST = {}
def to_jsx(html):
    c = Conv(); c.feed(html); c.close()
    assert not c.stack, c.stack
    LAST['link'] = c.uses_link
    return ''.join(c.out)

for LANG in ('en', 'ar'):
    os.makedirs(f'{OUT}/components/pages/{LANG}', exist_ok=True)
    footer_html = None
    for p in pages:
        key = re.search(r'data-page="(\w+)"', p).group(1)
        footer_html = re.search(r'<footer.*?</footer>', p, re.S).group(0)
        main = re.search(r'<main>(.*?)</main>\s*<footer', p, re.S).group(1)
        jsx = to_jsx(main)
        imports = "import Link from 'next/link';\n" if LAST['link'] else ''
        if key == 'offerings':
            order = iter(['best', 'secrets', 'best', 'secrets', 'secrets', 'best'])
            jsx = re.sub(r'href="#"', lambda m: f'href={{BOOK_LINKS.{LANG}.' + next(order) + '}', jsx)
            imports += "import { BOOK_LINKS } from '@/lib/site';\n"
        if key == 'contact':
            jsx = jsx.replace('>+1012 3456 789<', '><a className="ao-ct-link" dir="ltr" href={`tel:${SITE.contact.phoneHref}`}>{SITE.contact.phone}</a><')
            jsx = jsx.replace('>demo@gmail.com<', '><a className="ao-ct-link" dir="ltr" href={`mailto:${SITE.contact.email}`}>{SITE.contact.email}</a><')
            jsx = jsx.replace('>132 Dartmouth Street Boston, Massachusetts 02156 United States<', f'><span className="mx-bidi">{{SITE.contact.address.{LANG}}}</span><')
            jsx = jsx.replace(' data-email="demo@gmail.com"', '').replace('data-action=""', 'data-action="/api/contact"')
            imports += "import { SITE } from '@/lib/site';\n"
            # spam honeypot: real people never see or fill this field
            jsx = re.sub(r'(<form [^>]*>)', r'\1<input className="ao-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />', jsx)
        comp = key.capitalize() + 'Content'
        note = 'Markup, copy and layout are unchanged.' if LANG == 'en' else 'Arabic copy (lib/i18n source: tools/ar.py), same markup and layout.'
        open(f'{OUT}/components/pages/{LANG}/{comp}.tsx', 'w').write(
            f'/* Converted from the original HTML export. {note} */\n' + imports + '\n'
            f'export default function {comp}() {{\n  return (\n    <>\n{jsx}\n    </>\n  );\n}}\n')
    fj = to_jsx(footer_html).replace('rel="noopener"', 'rel="noopener noreferrer"')
    open(f'{OUT}/components/pages/{LANG}/FooterContent.tsx', 'w').write(
        "/* Shared footer, converted from the original HTML export. */\nimport Link from 'next/link';\n\n"
        f"export default function FooterContent() {{\n  return (\n{fj}\n  );\n}}\n")
print('assets', len(os.listdir(f'{OUT}/public/assets')), 'fonts', os.listdir(f'{OUT}/public/fonts'))
