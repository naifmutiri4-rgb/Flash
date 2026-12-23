"""Builds the design library from the owner's own "orism" repository.

    git clone https://github.com/naifmutiri4-rgb/orism /some/where
    python3 fs-docs/design-library/build.py /some/where

Writes pieces/<id>/{ar.html,en.html,style.css}, flows/<id>/…, pages/<id>.{ar,en}.html, systems.css and library.json beside this file.
Shapes, spacing, words and colours are the library's. tokens.css holds the system in use (Pulse); palettes.css the others.
"""
import json, re, shutil, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REF = Path(sys.argv[1]) / 'skills/orism-design/references'

# The platform forbids !important outside reduced motion, so those five rules win by a stronger selector instead.
STRONGER = {
    '.o-cmp__corner {': '.o-cmp th.o-cmp__corner {',
    '.o-cmp__group > * {': '.o-cmp .o-cmp__group.o-cmp__group > * {',
    '.o-cmp__last > * {': '.o-cmp .o-cmp__last.o-cmp__last > * {',
    '.o-table__pick {': '.o-table .o-table__pick.o-table__pick {',
    '.o-table__num {': '.o-table .o-table__num.o-table__num {',
}

def css_of(text):
    # A page number that is not shown must not stay in the keyboard's way.
    text = text.replace('.o-pages__far { display: none; }', '.o-pages__far, .o-pages__r:has(+ .o-pages__far) { display: none; }')
    out = []
    for line in text.strip().split('\n'):
        if '!important' in line and not line.startswith('@media (prefers-reduced-motion'):
            line = line.replace(' !important', '')
            for old, new in STRONGER.items():
                if line.startswith(old): line = new + line[len(old):]; break
            else: raise SystemExit('unhandled !important: ' + line)
        out.append(line)
    return '\n'.join(out) + '\n'

def block(text, heading, lang):
    m = re.search(re.escape(heading) + r'[^\n]*\n```' + lang + r'\n(.*?)```', text, re.S)
    if not m: raise SystemExit('missing ' + heading)
    return m[1].strip() + '\n'

def html_of(text):
    """Two small repairs for screen readers: a labelled group of stars or dots is a picture, and radio buttons are not tabs."""
    text = re.sub(r'(<(?:p|span) class="[^"]*__(?:stars|dots)")( aria-label=)', r'\1 role="img"\2', text)
    return text.replace('class="o-tabs__bar" role="tablist"', 'class="o-tabs__bar" role="radiogroup"')

def write(path, text):
    path = HERE / path; path.parent.mkdir(parents=True, exist_ok=True); path.write_text(text, encoding='utf-8')

def between(text, start): return re.search(start + r'\s*(.*)', text)[1].strip()

for name in ('pieces', 'flows', 'pages'): shutil.rmtree(HERE / name, ignore_errors=True)

groups = {}   # section title -> ids, in the library's own order
skill = (REF.parent / 'SKILL.md').read_text(encoding='utf-8').split('## 5.')[1]
for part in re.split(r'^### ', skill, flags=re.M)[1:]:
    ar, en = part.split('\n', 1)[0].split(' / ')
    groups[(ar.strip(), en.strip())] = re.findall(r'^\| `([a-z-]+)` \| (.+?) / (.+?) \|', part, re.M)

library = {'groups': [], 'pieces': [], 'pages': [], 'flows': [], 'systems': []}
pieces = {}
for (ar, en), rows in groups.items():
    library['groups'].append({'ar': ar, 'en': en, 'ids': [r[0] for r in rows]})
    for pid, name_ar, name_en in rows:
        text = (REF / 'components' / f'{pid}.md').read_text(encoding='utf-8')
        piece = {'id': pid, 'ar': name_ar, 'en': name_en,
                 'about': {'ar': between(text, r'\*\*الوصف \(AR\):\*\*'), 'en': between(text, r'\*\*About \(EN\):\*\*')}}
        prompt = {'ar': re.search(r'## الـ Prompt \(AR\)\n(.*?)\n## ', text, re.S)[1].strip(), 'en': re.search(r'## Prompt \(EN\)\n(.*?)\n## ', text, re.S)[1].strip()}
        piece['prompt'] = prompt
        write(f'pieces/{pid}/prompt.md', f'# {name_ar} / {name_en}\n\n{prompt["ar"]}\n\n---\n\n{prompt["en"]}\n')
        code = {'ar': html_of(block(text, '## HTML (AR', 'html')), 'en': html_of(block(text, '## HTML (EN', 'html')), 'css': css_of(block(text, '## CSS', 'css'))}
        pieces[pid] = code; library['pieces'].append(piece)
        write(f'pieces/{pid}/ar.html', code['ar']); write(f'pieces/{pid}/en.html', code['en']); write(f'pieces/{pid}/style.css', code['css'])

text = (REF / 'uiux-flows.md').read_text(encoding='utf-8')
for part in re.split(r'^## ', text, flags=re.M)[1:]:
    en, ar, fid = re.match(r'(.+?) — (.+?) \(`([a-z-]+)`\)', part).groups()
    flow = {'id': fid, 'ar': ar, 'en': en, 'about': {'ar': between(part, r'- \*\*AR:\*\*'), 'en': between(part, r'- \*\*EN:\*\*')}, 'steps': []}
    for n, step in enumerate(re.split(r'^#### ', part, flags=re.M)[1:], 1):
        s_en, s_ar = re.match(r'\d+\. (.+?) — (.+)', step).groups()
        flow['steps'].append({'ar': s_ar.strip(), 'en': s_en, 'why': {'ar': between(step, r'\*\*لماذا \(AR\):\*\*'), 'en': between(step, r'\*\*Why \(EN\):\*\*')}})
        write(f'flows/{fid}/{n}.ar.html', block(step, '**HTML (AR):**', 'html')); write(f'flows/{fid}/{n}.en.html', block(step, '**HTML (EN):**', 'html'))
    write(f'flows/{fid}/style.css', css_of(re.search(r'### Shared Flow CSS.*?```css\n(.*?)```', part, re.S)[1]))
    library['flows'].append(flow)

text = (REF / 'templates.md').read_text(encoding='utf-8')
for part in re.split(r'^## ', text, flags=re.M)[1:]:
    en, ar, tid = re.match(r'(.+?) — (.+?) \(`([a-z-]+)`\)', part).groups()
    ids = re.findall(r'^\d+\. \*\*`([a-z-]+)`\*\*', part, re.M)
    library['pages'].append({'id': tid, 'ar': ar, 'en': en, 'about': {'ar': between(part, r'- \*\*AR:\*\*'), 'en': between(part, r'- \*\*EN:\*\*')}, 'pieces': ids})
    for lang, title in (('ar', ar), ('en', en)):
        links = ''.join(f'<link rel="stylesheet" href="../pieces/{i}/style.css">\n' for i in dict.fromkeys(ids))
        body = '\n'.join(pieces[i][lang] for i in ids)
        write(f'pages/{tid}.{lang}.html', f'''<!DOCTYPE html>
<html lang="{lang}" dir="{'rtl' if lang == 'ar' else 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>{title}</title>
<link rel="stylesheet" href="../tokens.css">
<link rel="stylesheet" href="../palettes.css">
<link rel="stylesheet" href="../systems.css">
<link rel="stylesheet" href="../base.css">
{links}<script type="module" src="page.js"></script>
</head>
<body>
<div class="o-root">
{body}</div>
</body>
</html>
''')
write('pages/page.js', '''// A page opened from the library wears the scheme and the system picked there.
import { start } from '../kit.js';
const root = document.documentElement;
const wear = (d) => { for (const k of ['fsScheme', 'oSystem', 'oPalette']) if (d?.[k]) root.dataset[k] = d[k]; else delete root.dataset[k]; };
if (parent !== self) {
  addEventListener('message', (e) => { if (e.source === parent) wear(e.data); });
  parent.postMessage('ready', '*');
}
start();
''')

base = re.search(r'## Shared Base CSS.*?```css\n(.*?)```', (REF / 'base-and-platforms.md').read_text(encoding='utf-8'), re.S)[1]
write('base.css', '/* Shared by every piece: wrap them in <div class="o-root">. */\nbody { margin: 0; background: var(--o-page); }\n' + base)

# The six design systems keep their corners, type, depth and light; their colours are ours.
SHAPE = ('radius', 'font', 'head', 'shadow', 'glass', 'edge', 'blur', 'backdrop')
def shape(css, only=SHAPE): return [l.strip() for l in css.split('\n') if re.match(r'\s*--o-(' + '|'.join(only) + r')', l)]
def tint(line): return re.sub(r'rgb\((?!255 255 255|0 0 0)\d+ \d+ \d+ /', 'rgb(36 20 44 /', line)
out = ['/* Six looks for the same pieces: <html data-o-system="glass|metal|ink|souq|pulse|cloud">. Corners, type, depth and light change. */']
for part in re.split(r'^## ', (REF / 'design-systems.md').read_text(encoding='utf-8'), flags=re.M)[1:]:
    en, ar, sid = re.match(r'(.+?) — (.+?) \(`([a-z-]+)`\)', part).groups()
    light, dark = re.search(r'```css\n(.*?)```', part, re.S)[1].split('@media')
    library['systems'].append({'id': sid, 'ar': ar, 'en': en})
    at = f'[data-o-system="{sid}"]'
    out.append(f':root{at} {{\n  ' + '\n  '.join(map(tint, shape(light))) + '\n}')
    night = '; '.join(l.rstrip(';') for l in shape(dark))
    out.append(f'@media screen and (prefers-color-scheme: dark) {{ :root{at}:not([data-fs-scheme="light"]) {{ {night}; }} }}')
    out.append(f'@media screen {{ :root{at}[data-fs-scheme="dark"] {{ {night}; }} }}')
write('systems.css', '\n'.join(out) + '\n')

# Every palette of the library, and the platform's earlier colours as one more: <html data-o-palette="...">.
COLOURS = ('page', 'surface', 'text', 'quiet', 'line', 'brand', 'on-brand', 'soft', 'accent', 'ok', 'warn', 'bad', 'ink', 'on-ink', 'glow')
MULBERRY = ('faf9fb ffffff 211f26 65636d dbd8e0 4d1f59 ffffff cff3e3 207860 206c58 824f0d c92b30 351240 ffffff ffffff', '150d19 211628 f0eaf3 c0b3c8 443650 9ee5c7 10271d 3d2449 d3a9e2 b9d68b e4bf78 f1a69e 31223a f0eaf3 ffffff')
library['palettes'] = []
out = ['/* The colours of every palette; tokens.css has the one in use. */']
def palette(pid, light, dark):
    at = f'[data-o-palette="{pid}"]'
    out.append(f':root{at} {{ {light} }}\n@media screen and (prefers-color-scheme: dark) {{ :root{at}:not([data-fs-scheme="light"]) {{ {dark} }} }}\n@media screen {{ :root{at}[data-fs-scheme="dark"] {{ {dark} }} }}')
def picked(css): return ' '.join(f'--o-{k}: {re.search(rf"--o-{k}: ([^;]+);", css)[1].lower()};' for k in COLOURS)
for part in re.split(r'^## ', (REF / 'palettes.md').read_text(encoding='utf-8'), flags=re.M)[1:]:
    en, ar, pid = re.match(r'(.+?) — (.+?) \(`([a-z-]+)`\)', part).groups()
    light, dark = re.search(r'```css\n(.*?)```', part, re.S)[1].split('@media')
    library['palettes'].append({'id': pid, 'ar': ar, 'en': en}); palette(pid, picked(light).replace('#1a7f4e', '#177246').replace('#96590a', '#8c5309'), picked(dark))  # one shade deeper: status text sits on its own tint and must reach 4.5:1
PULSE = ('fafafb ffffff 0b0b12 585a68 e6e6ec 5b2ee8 ffffff eee8fd 84cc16 177246 8c5309 c2362b 0e0e12 f5f5f7 ffffff', '09090d 121218 f2f2f7 9c9dad 24242e a98bff 09090d 231b44 bef264 5ad69a f0b458 ff8a7a 1a1a20 f5f5f7 ffffff')
library['palettes'].insert(0, {'id': 'pulse', 'ar': 'نبض', 'en': 'Pulse'})
palette('pulse', *(' '.join(f'--o-{k}: #{v};' for k, v in zip(COLOURS, row.split())) for row in PULSE))
library['palettes'].append({'id': 'mulberry', 'ar': 'توتي ونعناعي', 'en': 'Mulberry and mint'})
palette('mulberry', *(' '.join(f'--o-{k}: #{v};' for k, v in zip(COLOURS, row.split())) for row in MULBERRY))
write('palettes.css', '\n'.join(out) + '\n')

# One file for the gallery, one record per line.
rows = []
for p in library['pieces']: rows.append({'kind': 'piece', **p, 'html': {l: pieces[p['id']][l] for l in ('ar', 'en')}, 'css': pieces[p['id']]['css']})
for f in library['flows']:
    d = HERE / 'flows' / f['id']
    steps = [{**s, 'html': {l: (d / f'{n}.{l}.html').read_text(encoding='utf-8') for l in ('ar', 'en')}} for n, s in enumerate(f['steps'], 1)]
    rows.append({'kind': 'flow', **f, 'steps': steps, 'css': (d / 'style.css').read_text(encoding='utf-8')})
rows += [{'kind': k, **r} for k in ('group', 'page', 'system', 'palette') for r in library[k + 's']]
write('library.json', '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n')
print({k: len(v) for k, v in library.items()})
