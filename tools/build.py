#!/usr/bin/env python3
"""Build index.html for the Entity page prototype.

The technical kit is taken from ../edge-management-ui/index.html at build time:
  - all platform + kit CSS (<style> blocks), fonts
  - the shell: platform side navigation, main toolbar, root attributes
  - JS: HELPERS (buttons, icons, status pill, charts), INSPECTORS (Spacing / Styles),
    v5 upgrade layer (prototype markup -> real Angular Material DOM), navigation show/hide,
    A/B side menu, table checkboxes, sticky table header shadow
  - dock (pd) styles and overlay elements
The app layer: tools/entities.js (what each entity page has on the platform), tools/app.js (list, entity details,
routing, dock controls) and tools/ep.css.

Usage: python3 tools/build.py   (from the repo root)
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
# review 02.12: the kit is pinned — a snapshot of the Edge prototype (27.11) lives in tools/kit/edge-kit.html.
# Building from the live ../edge-management-ui pulled that prototype's own later review CSS into this one
# (e.g. its 12px page insets), so GitHub Pages looked different from the preview.
EDGE = os.path.join(HERE, 'kit', 'edge-kit.html')
OUT = os.path.join(ROOT, 'index.html')

E = open(EDGE, encoding='utf8').read()
body_at = E.find('<body')

# ---------- CSS: every <style> block of the edge file, in order ----------
styles = re.findall(r'<style[^>]*>.*?</style>', E, flags=re.S)
# 18.12 perf: a platform rule ends in ":has(> .mat-icon) > .mat-icon + *". A universal subject after :has() makes the browser
# restyle the whole document on every DOM change (measured: ~2 s of style work per click with 300 rows). The hint block is not
# used in this prototype. "> .mat-icon + *" already implies the parent has a .mat-icon child, so :has() is dropped from that
# one selector (the doubled class keeps its specificity): same matches, no universal subject behind :has().
_n = sum(s.count('.tb-form-hint.tb-primary-fill:has(> .mat-icon) > .mat-icon + *') for s in styles)
styles = [s.replace('.tb-form-hint.tb-primary-fill:has(> .mat-icon) > .mat-icon + *', '.tb-form-hint.tb-form-hint.tb-primary-fill > .mat-icon + *') for s in styles]
assert _n >= 1, 'kit rule with the universal subject not found'
head_links = re.findall(r'<link [^>]*>', E[:body_at])

# ---------- scripts ----------
scripts = re.findall(r'<script([^>]*)>(.*?)</script>', E, flags=re.S)
main = scripts[1][1]
def sec(start_marker, end_marker=None):
    a = main.find(start_marker)
    assert a >= 0, start_marker
    b = main.find(end_marker, a) if end_marker else len(main)
    assert b >= 0, end_marker
    return main[a:b]
def section_start(title):
    i = main.find(title)
    assert i >= 0, title
    return main.rfind('/* ====', 0, i)
h0 = section_start('   HELPERS'); h1 = section_start('   LIST')
HELPERS = main[h0:h1]
i0 = section_start('   INSPECTORS')
i1 = main.find('\nshow();\n})();', i0)
INSPECTORS = main[i0:i1]
V5 = main[main.find('/* ================= v5: upgrade prototype markup'):]

def script_by_id(sid):
    for attrs, js in scripts:
        if 'id="%s"' % sid in attrs:
            return js
    raise KeyError(sid)
CHECKBOXES = script_by_id('pd-fx30-js')

n0 = E.find('/* 26.11 the side menu can be dragged by its title bar; the position is kept */')  # A/B window: drag by the title bar + close (x)
assert n0 >= 0, 'drag snippet not found'
n1 = E.find('})();', E.find('/* 26.11 A/B button', n0)) + len('})();')
NAV = E[n0:n1]
NAV = NAV.replace('if(ln.getAttribute("data-menu")==="edges"){if(window.egShow){var g=document.querySelector(\'[data-go="list"]\');if(g)g.click()}}',
                  'if(window.epMenu)window.epMenu(ln.getAttribute("data-menu"));')
assert 'epMenu' in NAV, 'nav patch failed'
# review 27.11: the Variants & modes window is open by default; × / A/B / Esc remember the choice (egS().ab)
_a='set(!pd.classList.contains("pd-drw-on"))},true);'
_b='if(ev.key==="Escape"&&pd.classList.contains("pd-drw-on"))set(false)});'
assert NAV.count(_a)==1 and NAV.count(_b)==1, 'ab patch anchors'
NAV = NAV.replace(_a,'var on=!pd.classList.contains("pd-drw-on");egS().ab=on?1:0;egSave();set(on)},true);')
NAV = NAV.replace(_b,'if(ev.key==="Escape"&&pd.classList.contains("pd-drw-on")){egS().ab=0;egSave();set(false)}});\n  set(egS().ab===1); /* 03.12 review: Variants & modes closed by default; only the Entity window is open */')
# review 27.11: no dock button to hide the platform navigation — it is always shown
assert NAV.count('show(egS().nav!==0);')==1, 'nav show anchor'
NAV = NAV.replace('show(egS().nav!==0);','show(true);')

assert 'pd-dragx' in NAV, 'drag/close snippet missing'
STICKY = 'document.addEventListener("scroll",function(ev){var tc=ev.target;if(!tc||tc.id!=="egTable")return;tc.classList.toggle("eg-scrolled",tc.scrollTop>0)},true);'

# ---------- markup from the edge shell ----------
B = E[body_at:]
root_open = re.search(r'<div class="tb-default tb-root"[^>]*>', B).group(0)
sn0 = B.find('<mat-sidenav'); sn1 = B.find('</mat-sidenav>') + len('</mat-sidenav>')
SIDENAV = B[sn0:sn1]
shell_open = re.search(r'<div class="shell[^"]*"[^>]*>', B).group(0)

# side menu: Edge management closed and inactive, Devices & assets open, Devices active
SIDENAV = SIDENAV.replace(' tb-toggled tb-active" data-menu="edge_management"', '" data-menu="edge_management"')
SIDENAV = SIDENAV.replace(' tb-active" data-menu="edges"', '" data-menu="edges"')
SIDENAV = SIDENAV.replace('<ul id="docs-menu-Edgemanagement" class="tb-menu-toggle-list tb-toggled" style="height: 160px;">',
                          '<ul id="docs-menu-Edgemanagement" class="tb-menu-toggle-list" style="height: 0px;">')
SIDENAV = re.sub(r'(data-menu="edge_management".*?tb-toggle-icon) tb-toggled', r'\1', SIDENAV, count=1, flags=re.S)
assert SIDENAV.count('tb-active') == 0, SIDENAV.count('tb-active')
n_items = 0

ov0 = B.find('<div class="pd-ov m" id="pdM">'); ov1 = B.find('<div class="pd-start"', ov0)
OVERLAYS = B[ov0:ov1]

def mi(n):
    return '<mat-icon class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color">%s</mat-icon>' % n
SPARK = '<mat-icon class="mat-icon notranslate mat-icon-no-color ep-spark"><svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%" aria-hidden="true"><path d="M19,1L17.74,3.75L15,5L17.74,6.26L19,9L20.25,6.26L23,5L20.25,3.75M9,4L6.5,9.5L1,12L6.5,14.5L9,20L11.5,14.5L17,12L11.5,9.5M19,15L17.74,17.74L15,19L17.74,20.25L19,23L20.25,20.25L23,19L20.25,17.74"/></svg></mat-icon>'
SWITCH_ON = ('<mat-slide-toggle class="mat-mdc-slide-toggle mat-primary ep-incl"><div class="mdc-form-field mat-internal-form-field">'
  '<button class="mdc-switch mdc-switch--selected mdc-switch--checked" role="switch" type="button" aria-checked="true"><span class="mdc-switch__track"></span>'
  '<span class="mdc-switch__handle-track"><span class="mdc-switch__handle"><span class="mdc-switch__shadow"><span class="mdc-elevation-overlay"></span></span>'
  '<span class="mdc-switch__ripple"></span><span class="mdc-switch__icons"><svg class="mdc-switch__icon mdc-switch__icon--on" viewBox="0 0 24 24"><path d="M19.69,5.23L8.96,15.96l-4.23-4.23L2.96,13.5l6,6L21.46,7L19.69,5.23z"></path></svg>'
  '<svg class="mdc-switch__icon mdc-switch__icon--off" viewBox="0 0 24 24"><path d="M20 13H4v-2h16v2z"></path></svg></span></span></span></button>'
  '<label class="mdc-label">Include customer entities</label></div></mat-slide-toggle>')

MAIN = '''<div class="tb-main tb-site-content" data-screen="list">
  <mat-toolbar class="mat-toolbar tb-main-toolbar mat-toolbar-single-row"><div class="mat-toolbar-tools">
    <div class="tb-breadcrumb flex flex-col"><h1 class="tb-page-title" id="egTitle">Devices</h1></div>
    <span class="flex-1"></span>
    <button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Fullscreen">%(fs)s</button>
    <button class="mdc-icon-button mat-mdc-icon-button mat-mdc-button-base" title="Notifications">%(nt)s</button>
  </div></mat-toolbar>
  <nav class="mat-mdc-tab-nav-bar mat-mdc-tab-header tb-router-tabs flex-1"><div class="mat-mdc-tab-link-container"><div class="mat-mdc-tab-list"><div class="mat-mdc-tab-links">
  </div></div></div></nav>
  <div class="tb-workarea">
    <section class="eg-screen on" data-eg="list">
      <div class="eg-fill">
        <div class="tb-entity-table tb-tabpane">
          <div class="tb-entity-table-content tb-outlined-border flex flex-col">
            <mat-toolbar class="mat-toolbar mat-mdc-table-toolbar mat-toolbar-single-row"><div class="mat-toolbar-tools">
              <div class="title-container flex flex-row items-center justify-start" id="epTbLeft"></div>
              <span class="flex-1"></span>
              <div class="ep-tbtns" id="epTbRight"></div>
            </div></mat-toolbar>
            <div class="table-container flex-1" id="egTable"></div>
            <mat-paginator class="ep-pag"><div class="pps">Items per page: <span class="ppsbox">10 %(dd)s</span></div><span id="epRange"></span>
              <div class="navs">%(p1)s%(p2)s%(p3)s%(p4)s</div></mat-paginator>
          </div>
        </div>
      </div>
      <div class="tb-details-drawer" id="egDrawer"></div>
      <div class="ep-splitter" id="epSplitter" title="Drag to resize"></div>
    </section>
    <section class="eg-screen" data-eg="page">
      <div class="eg-fill">
        <div class="tb-entity-table">
          <div class="tb-entity-table-content tb-outlined-border flex flex-col eg-pagecard ep-pagecard"><div class="eg-pagecol" id="epPage"></div></div>
        </div>
      </div>
    </section>
  </div>
</div>''' % dict(fs=mi('fullscreen'), nt=mi('notifications_none'), dv=mi('devices_other'), ws=mi('workspaces'), fl=mi('filter_list'),
                 sw=SWITCH_ON, sp=SPARK, ad=mi('add'), dd=mi('arrow_drop_down'),
                 p1='<button class="mdc-icon-button mat-mdc-icon-button" disabled title="First page">%s</button>' % mi('first_page'),
                 p2='<button class="mdc-icon-button mat-mdc-icon-button" disabled title="Previous page">%s</button>' % mi('chevron_left'),
                 p3='<button class="mdc-icon-button mat-mdc-icon-button" disabled title="Next page">%s</button>' % mi('chevron_right'),
                 p4='<button class="mdc-icon-button mat-mdc-icon-button" disabled title="Last page">%s</button>' % mi('last_page'))

DOCK = '''<div class="pd" id="pd">
  <div class="pd-left">
    <div class="pd-seg" title="Which surface of the entity is shown"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M14 4v16"/></svg><span class="k">Screen</span><span class="pd-segs"><button data-pd="screen" data-val="list">List</button><button data-pd="screen" data-val="panel">Side panel</button><button data-pd="screen" data-val="page">Details page</button></span></div>
    <div class="pd-seg" title="Read mode or edit mode (the edit FAB)"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg><span class="k">Mode</span><span class="pd-segs"><button data-pd="edit" data-val="0">View</button><button data-pd="edit" data-val="1">Edit</button></span></div>
  </div>
  <div class="pd-bar">
    <div class="pd-row" id="pdMainRow">
      <span class="pd-segs ep-preset" title="Saved setups: 1 · 2 · 3"><button data-pd="preset" data-val="1" title="1 · not named yet">1</button><button data-pd="preset" data-val="2" title="2 · Groups as a sidebar">2</button><button data-pd="preset" data-val="3" title="3 · Groups in a dropdown, details in Overview">3</button><span class="ep-prename" id="epPreName"></span></span>
      <span class="pd-segs ep-preset ep-layseg" title="Layout: Flat · Cards"><button data-pd="layout" data-val="flat">Flat</button><button data-pd="layout" data-val="cards">Cards</button></span>
      <button class="pd-btn pd-cmp ep-entbtn" data-pd="entmenu" title="Entity type: pick which entity the prototype shows"><svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg><span id="epEntLbl">Device</span><svg viewBox="0 0 24 24" class="ep-caret"><path d="M7 14l5-5 5 5"/></svg></button>
      <button class="pd-btn pd-designer-only pd-cmp" data-pd="spacing" title="Spacing"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="1"/><rect x="8" y="8" width="8" height="8"/></svg>Spacing</button>
      <button class="pd-btn pd-designer-only pd-cmp" data-pd="styles" title="Styles"><svg viewBox="0 0 24 24"><path d="M5 20L12 4l7 16"/><path d="M8 14h8"/></svg>Styles</button>
      <button class="pd-btn pd-cmp" data-pd="task" id="pdTaskBtn" title="Task context"><svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/></svg>Task</button>
      <button class="pd-btn pd-cmp" data-pd="reset" title="Back to the default state"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>Reset prototype</button>
      <button class="pd-btn icon pd-abbtn" id="pdAbBtn" type="button" title="Screens and modes" aria-expanded="false"><span class="pd-ab">A/B</span></button>
      <button class="pd-btn icon pd-fold" data-pd="fold" title="Hide prototype controls"><svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3 3.5M6.6 7.6C4.3 9.2 3 12 3 12s4 6 9 6c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 10a3 3 0 0 0 4.2 4.2"/></svg></button>
    </div>
  </div>
  <div class="ep-entwin" id="epEntPop"><div class="ep-entdrag" title="Drag to move"><span class="grip">\u2237</span>Entity<button class="ep-entx" type="button" title="Close" aria-label="Close"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button></div><div class="ep-entlist"></div></div>
  <div class="pd-pop pd-task" id="pdTaskPop"><h6>Task</h6><div class="pd-task-body">
<p><b>Контекст.</b><br>Entity page — сторінка окремої сутності (device, asset, customer, edge…). Зараз це одна й та сама панель деталей: бокова над списком або «Open details page» у картці фіксованої ширини.</p>
<p><b>Цей екран.</b><br>Baseline: entity pages (Device, Asset, Customer, User, Edge, профілі, Role, Integration, Converter, Calculated field — перемикач в A/B) так, як вони виглядають на thingsboard.cloud (PE) станом на 27.11.2026. Від нього робимо варіанти уніфікованої entity page.</p>
<p><b>Нова версія.</b><br>A/B → Version: A · Summary (рекомендовано), B · Columns, C · Side nav; Current — як зараз. Принципи і джерела — research.md.</p>
<p><b>Що не так зараз.</b><br>Див. audit.md у репо: таби ховаються за стрілками, стіна однакових кнопок, Delete посеред ряду, edit mode ховає таби і дії, details page не використовує ширину.</p>
</div></div>
</div>'''

APP = open(os.path.join(HERE, 'app.js'), encoding='utf8').read()
APP = APP.replace('/* @@ENTITIES@@ */', open(os.path.join(HERE, 'entities.js'), encoding='utf8').read())
# 22.12: widget preview images of the platform (application/src/main/data/json/system/widget_types, Apache 2.0) and the Docker
# icon of the Check connectivity dialog (ui-ngx/src/assets/docker.svg) live in tools/kit/widget-images.json: { widget name: data URI }.
_wi = os.path.join(HERE, 'kit', 'widget-images.json')
_wij = open(_wi, encoding='utf8').read() if os.path.exists(_wi) else '{}'
# build id: changes with every change of the app layer; the page compares it with the one saved next to the viewer's settings
import hashlib as _hl
_v2 = open(os.path.join(HERE, 'app-v2.js'), encoding='utf8').read()
_bid = _hl.md5((APP + _v2 + open(os.path.join(HERE, 'ep.css'), encoding='utf8').read()).encode('utf8')).hexdigest()[:10]
# the day the change tree covers (the last day with a build in tree/week.js): shown on the Change tree button where week.js itself cannot be read
_tday = ''
try:
    _w = open(os.path.join(ROOT, 'tree', 'week.js'), encoding='utf8').read()
    _w = __import__('json').loads(_w[_w.rindex('window.WEEK = ') + 14:].rstrip().rstrip(';'))
    for _d in _w.get('days', []):
        if _d.get('commit'): _tday = _d['date']
except Exception:
    pass
APP = APP.replace('/* @@V2@@ */', 'var EP_TREE_DAY="' + _tday + '",EP_BUILD="' + _bid + '",EP_BUILT="' + __import__('datetime').datetime.now(__import__('datetime').timezone(__import__('datetime').timedelta(hours=2))).strftime('%d.%m.%Y %H:%M') + '";var EP_WIMG=' + _wij + ';\n' + _v2)
APP = APP.replace('/* @@HELPERS@@ */', HELPERS).replace('/* @@INSPECTORS@@ */', INSPECTORS)
EPCSS = open(os.path.join(HERE, 'ep.css'), encoding='utf8').read()
# AI assistant panel styles, shared with the Edge management prototype (the platform side panel ported from ui-ngx)
EPCSS = open(os.path.join(HERE, 'aip.css'), encoding='utf8').read() + '\n' + EPCSS

# 24.12: while the page is being built it used to show its half-built states for a second or two (the empty "Devices" shell while
# the script downloads, then the list without the side menu, then the rest). Now the page stays covered until everything is built
# and settled, and shows the platform's own loading mark meanwhile: three bouncing dots, as in ui-ngx/src/index.html
# (#tb-loading-spinner: 136x30, dots 30px, rgb(43,160,199), 1.4s). The cover is lifted by the last script; if that script
# never arrives, a timer lifts it after 15 s so the page is never stuck behind the dots.
BOOT_HEAD = ('<style id="ep-boot">html.ep-boot body>*:not(#epBoot){opacity:0!important;pointer-events:none!important}'
             '#epBoot{position:fixed;top:0;right:0;bottom:0;left:0;margin:auto;width:136px;height:30px;text-align:center;z-index:2147483000}'
             'html:not(.ep-boot) #epBoot{display:none}'
             '#epBoot>div{display:inline-block;width:30px;height:30px;margin-right:10px;border-radius:100%;background-color:rgb(43,160,199);animation:epBootB 1.4s infinite ease-in-out both}'
             '#epBoot>div:nth-child(1){animation-delay:-.32s}#epBoot>div:nth-child(2){animation-delay:-.16s}'
             '@keyframes epBootB{0%,80%,100%{transform:scale(0)}40%{transform:scale(1)}}</style>'
             '<script>window.__epBootT=setTimeout(function(){document.documentElement.classList.remove("ep-boot")},15000)</script>')
BOOT_BODY = '<div id="epBoot" aria-label="Loading"><div></div><div></div><div></div></div>'
BOOT_END = ('<script id="ep-boot-end">(function(){var d=document.documentElement,n=-1,same=0,t0=Date.now();'
            'function lift(){clearTimeout(window.__epBootT);d.classList.remove("ep-boot");window.__epBootAt=Date.now()}'
            '/* lifted when no settle pass has run for two frames in a row (or after 2 s at most) */'
            'function tick(){var c=window.__epN||0;if(c===n)same++;else{same=0;n=c}if(same>=2||Date.now()-t0>2000)lift();else requestAnimationFrame(tick)}'
            'requestAnimationFrame(tick)})();</script>')
html = ('<!DOCTYPE html>\n<html lang="en" class="ep-boot"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Entity page prototype (baseline)</title>' + BOOT_HEAD + ''.join(head_links) + '\n' + '\n'.join(styles) +
        '\n<style id="ep-app">\n' + EPCSS + '</style>\n</head>\n<body>\n' + BOOT_BODY + '\n' + root_open + '\n' + shell_open + '\n' + SIDENAV + '\n' + MAIN +
        '\n</div>\n</div>\n' + DOCK + '\n' + OVERLAYS +
        '\n<script>\n' + APP + '\n</script>\n<script>\n' + V5 + '\n</script>\n<script>\n' + NAV + '\n</script>\n<script id="pd-fx30-js">' + CHECKBOXES +
        '</script>\n<script>\n' + STICKY + '\n</script>\n' + BOOT_END + '\n</body></html>\n')
# 21.12: the AI section of the platform uses Material Icons Round (fontSet="material-icons-round"); the prototype follows it.
# The font is embedded (tools/kit/material-icons-round.woff2, Apache 2.0), so the icons do not depend on a network request.
import base64 as _b64
_rf = _b64.b64encode(open(os.path.join(HERE, 'kit', 'material-icons-round.woff2'), 'rb').read()).decode('ascii')
html = html.replace('</head>', '<style id="ep-icons-round">@font-face{font-family:"Material Icons Round";font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,' + _rf + ') format("woff2")}</style></head>', 1)
# 24.12: speed guard — a `:has()` on a page-size container, or one followed by "any element", makes every click restyle the whole
# page (the prototype lagged for this reason on 18.12 and again on 24.12). See tools/csslint.py.
import csslint as _lint
_slow = [(r, x) for c in re.findall(r'<style[^>]*>(.*?)</style>', html, flags=re.S) for r, x in _lint.find(c)]
if _slow:
    for r, x in _slow: print('SLOW CSS', r, x[:240])
    raise SystemExit('build stopped: %d selector(s) above would make the prototype lag — see tools/csslint.py' % len(_slow))
open(OUT, 'w', encoding='utf8').write(html)
print('wrote', OUT, len(html), 'chars')
# 23.12: version.json sits next to index.html — an open page asks for it to learn that a newer build is published
import json as _json
open(os.path.join(ROOT, 'version.json'), 'w', encoding='utf8').write(_json.dumps({'build': _bid}) + '\n')
