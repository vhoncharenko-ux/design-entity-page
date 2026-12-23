#!/usr/bin/env python3
"""Change tree: turns the PNGs made by shots.js into the pictures of the week and writes tree/week.js.

    python3 pack.py --tree <repo>/tree --raw <dir with PNGs and shots.json> --meta <meta.json from `report.js snap`>

For every route the builds are compared in order (start of the week, Monday ... Friday). A build gets its own picture
only if it differs from the build before it; otherwise the day simply shows the earlier picture. Pictures are lossless
WebP in tree/img/<week>/, so a new picture is compared with the stored one pixel by pixel; up to --noise pixels may
differ (a seconds digit in a live timestamp), more than that is a change. If the earlier picture is not in --tree
(not copied to this machine), the sha1 of the pixels kept in week.js decides. New files are listed at the end, so they
can be copied to the repo. Needs Pillow."""
import argparse, hashlib, json, os, sys
from PIL import Image, ImageChops

ap = argparse.ArgumentParser(); ap.add_argument('--tree', required=True); ap.add_argument('--raw', required=True); ap.add_argument('--meta', required=True)
ap.add_argument('--noise', type=int, default=400); a = ap.parse_args()
meta = json.load(open(a.meta, encoding='utf8'))
wj = os.path.join(a.tree, 'week.js')
W = None
if os.path.exists(wj):
    s = open(wj, encoding='utf8').read(); W = json.loads(s[s.rindex('window.WEEK = ') + 14:].rstrip().rstrip(';'))
    if W.get('week') != meta['week']: W = None
if W is None: W = {'week': meta['week'], 'shots': {}, 'hash': {}}
res = json.load(open(os.path.join(a.raw, 'shots.json'), encoding='utf8'))
done = {(r['key'], r['route']) for r in res if r.get('ok')}
shot = {k for k, _ in done}
# a build counts as shot (its blob is recorded) only when this run really made its pictures, or it was recorded before
old = {d['key']: d for d in W.get('days', [])}; oldbase = W.get('base') or {}
blob = lambda key, new, was: new if (key in shot or was == new) else was
W['clock'] = meta['clock']; W['base'] = dict(meta['base'], blob=blob('base', meta['base'].get('blob'), oldbase.get('blob')))
W['days'] = [{'key': d['key'], 'date': d['date'], 'commit': d['commit'], 'blob': blob(d['key'], d.get('blob'), old.get(d['key'], {}).get('blob')), 'commits': d['commits'], 'subjects': d['subjects']} for d in meta['days']]
KEYS = ['base'] + [d['key'] for d in W['days']]
outdir = os.path.join(a.tree, 'img', W['week']); os.makedirs(outdir, exist_ok=True)
written, problems = [], [r for r in res if not r.get('ok') and not r.get('skip')] + [r for r in res if r.get('failed')]

def pix(key, route):
    im = Image.open(os.path.join(a.raw, key + '__' + route + '.png')).convert('RGB')
    return im, hashlib.sha1(('%dx%d' % im.size).encode() + im.tobytes()).hexdigest()[:16]

routes = sorted({r['route'] for r in res} | set(W['shots'].keys()))
for route in routes:
    sh = W['shots'].setdefault(route, {}); hs = W['hash'].setdefault(route, {})
    for key in KEYS:
        if (key, route) not in done: continue
        im, hx = pix(key, route)
        prev, pfile = None, None                                 # the build before this one: its hash and its picture
        for k in KEYS[:KEYS.index(key)]:
            if k in hs: prev = hs[k]
            if k in sh: pfile = sh[k]
        same = hx == prev
        if not same and pfile and os.path.exists(os.path.join(a.tree, 'img', pfile)):
            old = Image.open(os.path.join(a.tree, 'img', pfile)).convert('RGB')
            if old.size == im.size:
                d = ImageChops.difference(old, im).convert('L').point(lambda v: 255 if v > 10 else 0)
                n = d.histogram()[255]
                if n <= a.noise: same = True; hx = prev         # only noise: keep the earlier picture and its hash
        hs[key] = hx
        if same: sh.pop(key, None); continue                     # same picture as the day before: no file of its own
        rel = W['week'] + '/' + key + '_' + route + '.webp'
        im.save(os.path.join(a.tree, 'img', rel), 'WEBP', lossless=True, method=6)
        sh[key] = rel; written.append('img/' + rel)
    if not sh: W['shots'].pop(route, None)
open(wj, 'w', encoding='utf8').write('/* Made by tools/report/pack.py; do not edit by hand. The days of the week, their builds and the screenshots of every route:\n'
    '   shots[route][key] = picture of the build of that day (key: base = start of the week, d1..d5 = Monday..Friday), only where it differs from the day before. */\n'
    'window.WEEK = ' + json.dumps(W, ensure_ascii=False, indent=1) + ';\n')
print('week.js: %d routes, days with a build: %s' % (len(W['shots']), ', '.join(d['date'][8:] for d in W['days'] if d['commit'])))
for d in W['days']:
    n = sum(1 for r in W['shots'].values() if d['key'] in r)
    if d['commit']: print('  %s (%s): %d of %d screens look different from the day before' % (d['date'], d['commit'], n, len(W['shots'])))
print('written: %d files' % len(written)); [print('  ' + f) for f in written]
if problems:
    print('PROBLEMS:'); [print('  %s %s: %s' % (r['key'], r['route'], r.get('error') or ('step failed: ' + str(r.get('failed'))))) for r in problems]
