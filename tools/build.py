#!/usr/bin/env python3
"""Build index.html for the Entity page prototype.

The technical kit is taken from ../edge-management-ui/index.html at build time:
  - all platform + kit CSS (<style> blocks), fonts
  - the shell: platform side navigation, main toolbar, root attributes
  - JS: HELPERS (buttons, icons, status pill, charts), INSPECTORS (Spacing / Styles),
    v5 upgrade layer (prototype markup -> real Angular Material DOM), navigation show/hide,
    A/B side menu, table checkboxes, sticky table header shadow
  - dock (pd) styles and overlay elements
The app layer (data, list, entity details, routing, dock controls) is tools/device-app.js + tools/ep.css.

Usage: python3 tools/build.py   (from the repo root)
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
EDGE = os.path.join(ROOT, '..', 'edge-management-ui', 'index.html')
OUT = os.path.join(ROOT, 'index.html')

E = open(EDGE, encoding='utf8').read()
body_at = E.find('<body')

# ---------- CSS: every <style> block of the edge file, in order ----------
styles = re.findall(r'<style[^>]*>.*?</style>', E, flags=re.S)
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

n0 = E.find('/* 26.11 platform navigation: the round button next to A/B')
n1 = E.find('})();', E.find('/* 26.11 A/B button', n0)) + len('})();')
NAV = E[n0:n1]
NAV = NAV.replace('if(ln.getAttribute("data-menu")==="edges"){if(window.egShow){var g=document.querySelector(\'[data-go="list"]\');if(g)g.click()}}',
                  'if(ln.getAttribute("data-menu")==="devices"&&window.epGoList)window.epGoList();')
assert 'epGoList' in NAV, 'nav patch failed'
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
SIDENAV = SIDENAV.replace('tb-button-toggle mat-mdc-button mat-unthemed" data-menu="entities"',
                          'tb-button-toggle mat-mdc-button mat-unthemed tb-toggled tb-active" data-menu="entities"')
m = re.search(r'<ul id="docs-menu-Devices&assets" class="tb-menu-toggle-list" style="height: 0px;">(.*?)</ul>', SIDENAV, flags=re.S)
n_items = m.group(1).count('<li')
SIDENAV = SIDENAV.replace('<ul id="docs-menu-Devices&assets" class="tb-menu-toggle-list" style="height: 0px;">',
                          '<ul id="docs-menu-Devices&assets" class="tb-menu-toggle-list tb-toggled" style="height: %dpx;">' % (n_items * 40))
SIDENAV = re.sub(r'(data-menu="entities".*?tb-toggle-icon)(")', r'\1 tb-toggled\2', SIDENAV, count=1, flags=re.S)
SIDENAV = SIDENAV.replace('mat-mdc-button mat-unthemed" data-menu="devices"', 'mat-mdc-button mat-unthemed tb-active" data-menu="devices"')
assert SIDENAV.count('tb-active') == 2, SIDENAV.count('tb-active')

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
    <a class="mdc-tab mat-mdc-tab-link mat-mdc-focus-indicator mdc-tab--active mat-mdc-tab-label-active"><span class="mdc-tab__content"><span class="mdc-tab__text-label">%(dv)s<span>All</span></span></span><span class="mdc-tab-indicator mdc-tab-indicator--active"><span class="mdc-tab-indicator__content mdc-tab-indicator__content--underline"></span></span></a>
    <a class="mdc-tab mat-mdc-tab-link mat-mdc-focus-indicator eg-tabnoclick" aria-disabled="true"><span class="mdc-tab__content"><span class="mdc-tab__text-label">%(ws)s<span>Groups</span></span></span><span class="mdc-tab-indicator"><span class="mdc-tab-indicator__content mdc-tab-indicator__content--underline"></span></span></a>
  </div></div></div></nav>
  <div class="tb-workarea">
    <section class="eg-screen on" data-eg="list">
      <div class="eg-fill">
        <div class="tb-entity-table tb-tabpane">
          <div class="tb-entity-table-content tb-outlined-border flex flex-col">
            <mat-toolbar class="mat-toolbar mat-mdc-table-toolbar mat-toolbar-single-row"><div class="mat-toolbar-tools">
              <div class="title-container flex flex-row items-center justify-start">
                <span class="ep-ttitle">Devices</span>
                <button class="mdc-button mat-mdc-button-base mdc-button--outlined mat-mdc-outlined-button">%(fl)s<span class="mdc-button__label">Device filter</span></button>
                %(sw)s
              </div>
              <span class="flex-1"></span>
              <div class="ep-tbtns">
                <button class="mdc-button mat-mdc-button-base mdc-button--outlined mat-mdc-outlined-button ep-ai-o">%(sp)s<span class="mdc-button__label">Configure with AI</span></button>
                <button class="mdc-button mat-mdc-button-base mdc-button--unelevated mat-mdc-unelevated-button">%(ad)s<span class="mdc-button__label">Add device</span></button>
              </div>
            </div></mat-toolbar>
            <div class="table-container flex-1" id="egTable"></div>
            <mat-paginator class="ep-pag"><div class="pps">Items per page: <span class="ppsbox">10 %(dd)s</span></div><span id="epRange"></span>
              <div class="navs">%(p1)s%(p2)s%(p3)s%(p4)s</div></mat-paginator>
          </div>
        </div>
      </div>
      <div class="tb-details-drawer" id="egDrawer"></div>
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
      <button class="pd-btn pd-designer-only pd-cmp" data-pd="spacing" title="Spacing"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="1"/><rect x="8" y="8" width="8" height="8"/></svg>Spacing</button>
      <button class="pd-btn pd-designer-only pd-cmp" data-pd="styles" title="Styles"><svg viewBox="0 0 24 24"><path d="M5 20L12 4l7 16"/><path d="M8 14h8"/></svg>Styles</button>
      <button class="pd-btn pd-cmp" data-pd="task" id="pdTaskBtn" title="Task context"><svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/></svg>Task</button>
      <button class="pd-btn pd-cmp" data-pd="reset" title="Back to the default state"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>Reset prototype</button>
      <button class="pd-btn icon pd-navbtn" id="pdNavBtn" type="button" title="Platform navigation: show / hide"><svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M9.5 4.5v15M5.5 8.5h1.5M5.5 11.5h1.5"/></svg></button>
      <button class="pd-btn icon pd-abbtn" id="pdAbBtn" type="button" title="Screens and modes" aria-expanded="false"><span class="pd-ab">A/B</span></button>
      <button class="pd-btn icon pd-fold" data-pd="fold" title="Hide prototype controls"><svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3 3.5M6.6 7.6C4.3 9.2 3 12 3 12s4 6 9 6c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 10a3 3 0 0 0 4.2 4.2"/></svg></button>
    </div>
  </div>
  <div class="pd-pop pd-task" id="pdTaskPop"><h6>Task</h6><div class="pd-task-body">
<p><b>Контекст.</b><br>Entity page — сторінка окремої сутності (device, asset, customer, edge…). Зараз це одна й та сама панель деталей: бокова над списком або «Open details page» у картці фіксованої ширини.</p>
<p><b>Цей екран.</b><br>Baseline: Devices так, як вони виглядають на thingsboard.cloud (PE) станом на 27.11.2026. Від нього робимо варіанти уніфікованої entity page.</p>
<p><b>Що не так зараз.</b><br>Див. audit.md у репо: таби ховаються за стрілками, стіна однакових кнопок, Delete посеред ряду, edit mode ховає таби і дії, details page не використовує ширину.</p>
</div></div>
</div>'''

APP = open(os.path.join(HERE, 'device-app.js'), encoding='utf8').read()
APP = APP.replace('/* @@HELPERS@@ */', HELPERS).replace('/* @@INSPECTORS@@ */', INSPECTORS)
EPCSS = open(os.path.join(HERE, 'ep.css'), encoding='utf8').read()

html = ('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Entity page — Devices (baseline)</title>' + ''.join(head_links) + '\n' + '\n'.join(styles) +
        '\n<style id="ep-app">\n' + EPCSS + '</style>\n</head>\n<body>\n' + root_open + '\n' + shell_open + '\n' + SIDENAV + '\n' + MAIN +
        '\n</div>\n</div>\n' + DOCK + '\n' + OVERLAYS +
        '\n<script>\n' + APP + '\n</script>\n<script>\n' + V5 + '\n</script>\n<script>\n' + NAV + '\n</script>\n<script id="pd-fx30-js">' + CHECKBOXES +
        '</script>\n<script>\n' + STICKY + '\n</script>\n</body></html>\n')
open(OUT, 'w', encoding='utf8').write(html)
print('wrote', OUT, len(html), 'bytes; side menu items in Devices & assets:', n_items)
