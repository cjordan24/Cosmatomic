#!/usr/bin/env python3
"""W6 prose audit: fetch a page as plain text (robots.txt first), cached, and check quotes against it.

  python3 -I pagetext.py fetch <url>            -> prints the cache path of the extracted text (or ERROR ...)
  python3 -I pagetext.py has <url> <quote>      -> FOUND / NOT-FOUND / ERROR (normalised substring match)

Text extraction is deliberately simple and fixed (stdlib html.parser: drop script/style/nav markup, keep text
with spaces between blocks) so the agents and the orchestrator read exactly the same words. PDFs are not
extracted (no PDF tooling on this machine): fetch reports ERROR pdf.
Cache: $PAGETEXT_CACHE (default: the W7 session scratchpad w7-pages/) (untrusted downloaded data; never executed).
"""
import hashlib, html, os, re, sys, unicodedata, urllib.parse, urllib.request, urllib.robotparser
from html.parser import HTMLParser

CACHE = os.environ.get('PAGETEXT_CACHE', '/private/tmp/claude-501/s/207238914700/scratchpad/w7-pages')
UA = 'Mozilla/5.0 (compatible; science-source-check/1.0)'
os.makedirs(CACHE, exist_ok=True)

class Text(HTMLParser):
    SKIP = {'script', 'style', 'noscript', 'svg', 'template'}
    BLOCK = {'p', 'div', 'br', 'li', 'tr', 'td', 'th', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'section', 'article', 'table', 'dd', 'dt', 'blockquote', 'pre', 'figcaption', 'caption'}
    def __init__(self):
        super().__init__(convert_charrefs=True); self.out = []; self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP: self.skip += 1
        elif tag in self.BLOCK: self.out.append('\n')
        elif tag == 'img':
            alt = dict(attrs).get('alt')
            if alt: self.out.append(f' [img: {alt}] ')
    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip: self.skip -= 1
        elif tag in self.BLOCK: self.out.append('\n')
    def handle_data(self, d):
        if not self.skip: self.out.append(d)

def key(url): return hashlib.sha1(url.encode()).hexdigest()[:16]

def robots_ok(url):
    p = urllib.parse.urlsplit(url)
    rp = urllib.robotparser.RobotFileParser()
    try:
        req = urllib.request.Request(f'{p.scheme}://{p.netloc}/robots.txt', headers={'User-Agent': UA})
        with urllib.request.urlopen(req, timeout=20) as r: rp.parse(r.read().decode('utf-8', 'replace').splitlines())
    except urllib.error.HTTPError as e:
        if e.code in (401, 403): return False, f'robots.txt {e.code}'
        return True, f'robots.txt {e.code} (no rules)'
    except Exception as e:
        return True, f'robots.txt unreachable ({type(e).__name__})'
    return rp.can_fetch(UA, url), 'robots.txt read'

def fetch(url):
    path = os.path.join(CACHE, key(url) + '.txt')
    if os.path.exists(path): return path
    ok, why = robots_ok(url)
    if not ok: raise RuntimeError(f'disallowed by {why}')
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'text/html,text/plain,*/*'})
    with urllib.request.urlopen(req, timeout=60) as r:
        ctype = r.headers.get('Content-Type', ''); raw = r.read(); status = r.status
    if status != 200: raise RuntimeError(f'HTTP {status} (not a normal page: challenge or rate limit)')
    if 'pdf' in ctype or raw[:5] == b'%PDF-': raise RuntimeError('pdf (not extractable here)')
    s = raw.decode('utf-8', 'replace')
    if 'html' in ctype or '<html' in s[:2000].lower():
        t = Text(); t.feed(s); s = ''.join(t.out)
    s = re.sub(r'[ \t\r\f\v]+', ' ', s); s = re.sub(r'\n\s*\n+', '\n\n', s)
    with open(path, 'w') as f: f.write(f'URL: {url}\n\n{s.strip()}\n')
    return path

def norm(s):
    s = unicodedata.normalize('NFKC', html.unescape(s))
    s = s.translate(str.maketrans({'‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '−': '-', ' ': ' ', '·': '.', '×': 'x'}))
    return re.sub(r'\s+', ' ', s).strip().lower()

if __name__ == '__main__':
    cmd, url = sys.argv[1], sys.argv[2]
    try:
        p = fetch(url)
    except Exception as e:
        print(f'ERROR {e}'); sys.exit(2)
    if cmd == 'fetch': print(p)
    elif cmd == 'has':
        body = norm(open(p).read()); q = norm(sys.argv[3])
        print('FOUND' if q and q in body else 'NOT-FOUND')
