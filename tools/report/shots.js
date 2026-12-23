/* Change tree: screenshots of every route of one or more prototype builds.
   Usage:  node shots.js --out <dir> --routes a,b,c --clock 2026-12-21T10:00:00Z --snap base=/path/base.html --snap d1=/path/d1.html [--par 2]
   One PNG per build and route: <out>/<key>__<route>.png, plus <out>/shots.json (what worked, what did not).
   Every route is opened on a fresh page (clean localStorage) through the build's own deep link index.html#go-<route>,
   so a screenshot always shows what that build really does. The clock starts at the same moment for every page, so the same
   build gives the same picture on any day; outside requests are blocked (fonts come from the machine). */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { chromium } = require("playwright");
const arg = (k, all) => { const r = []; process.argv.forEach((a, i) => { if (a === "--" + k) r.push(process.argv[i + 1]); }); return all ? r : r[0]; };
const OUT = arg("out"), ROUTES = (arg("routes") || "").split(",").filter(Boolean), CLOCK = arg("clock"), PAR = +(arg("par") || 2);
const SNAPS = arg("snap", true).map(s => { const i = s.indexOf("="); return { key: s.slice(0, i), file: path.resolve(s.slice(i + 1)) }; });
if (!OUT || !ROUTES.length || !SNAPS.length || !CLOCK) { console.error("usage: see the header of this file"); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });

/* Material Icons: the builds ask Google Fonts for it; here it is served from the npm package (installed on first run) */
function iconCss() {
  const dir = path.join(require("os").tmpdir(), "ep-report-fonts");
  const f = path.join(dir, "node_modules/material-icons/iconfont/material-icons.woff2");
  if (!fs.existsSync(f)) { fs.mkdirSync(dir, { recursive: true }); try { cp.execSync("npm i --silent --no-audit --no-fund material-icons", { cwd: dir, stdio: "ignore" }); } catch (e) {} }
  if (!fs.existsSync(f)) { console.error("WARN: material-icons font is missing; icons of older builds may show as text"); return ""; }
  return "@font-face{font-family:'Material Icons';font-style:normal;font-weight:400;src:url(data:font/woff2;base64," + fs.readFileSync(f).toString("base64") + ") format('woff2')}" +
    ".material-icons{font-family:'Material Icons';font-weight:normal;font-style:normal;font-size:24px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-feature-settings:'liga';font-feature-settings:'liga';-webkit-font-smoothing:antialiased}";
}
const ICONS = iconCss();
/* not part of any screen: designer panel, build label, tools in the corner, the newer-version bar */
const HIDE = "#pd,.pd,.ep-pd,#epVer,#epNewVer,#epStale,#epTreeBtn{opacity:0!important;pointer-events:none!important}*{caret-color:transparent!important}";

async function shoot(browser, snap, route) {   /* one page, one route */
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, timezoneId: "Europe/Kyiv", locale: "en-US" });
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(String(e.message).split("\n")[0].slice(0, 160)));
  /* the clock starts at the same moment for every page and then runs: "2 min ago" and dates stay the same from day to day,
     while the page's own timing logic (debounces, guards) works as usual. Timers and performance.now() are not touched. */
  await p.addInitScript(t0 => { const RD = Date, off = t0 - RD.now();
    function FD(...a) { if (!(this instanceof FD)) return new RD(RD.now() + off).toString(); return a.length ? new RD(...a) : new RD(RD.now() + off); }
    FD.prototype = RD.prototype; FD.now = () => RD.now() + off; FD.parse = RD.parse; FD.UTC = RD.UTC; window.Date = FD; }, new Date(CLOCK).getTime());
  await p.route(/fonts\.googleapis\.com\/icon/, r => r.fulfill({ contentType: "text/css", body: ICONS }));
  await p.route(u => /^https?:/.test(u.toString()) && !/fonts\.googleapis\.com\/icon/.test(u.toString()), r => r.abort());
  const res = { key: snap.key, route, ok: false };
  try {
    const tl = Date.now();
    await p.goto("file://" + snap.file + "#go-" + route, { waitUntil: "load", timeout: 90000 });   /* a new context has an empty localStorage */
    const L = Date.now() - tl;                                   /* how heavy this build is on this machine; the waits below scale with it */
    await p.addStyleTag({ content: HIDE });
    const has = await p.evaluate(r => { try { return window.epGoRoutes().indexOf(r) >= 0; } catch (e) { return false; } }, route);
    if (!has) { res.skip = "no such route in this build"; try { await ctx.close(); } catch (e) {} return res; }
    /* wait until the route has run: newer builds say so (window.__epGoDone); older ones are watched until what is on screen stops changing */
    const t0 = Date.now(); let last = "", same = 0;
    for (;;) {
      await p.waitForTimeout(400);
      const s = await p.evaluate(() => { const vis = e => !!(e.offsetParent || getComputedStyle(e).position === "fixed"), q = x => [].filter.call(document.querySelectorAll(x), vis);
        const tab = q("[data-gtab].on,[data-gtab].active,[data-gtab][aria-selected=true]").map(e => e.getAttribute("data-gtab")).join("/");
        return { done: window.__epGoDone, flag: "__epGoDone" in window, sig: [q(".ep-dlg").length, q(".ep-menu,.ep2-menu,.mat-mdc-menu-panel,.tb-hmenu").length, tab, q(".ep-dlg h2,.ep-dlg-head").map(e => e.textContent.trim().slice(0, 30)).join("/"), q("#egDrawer,#epPage").length, document.querySelectorAll("#egTable mat-row").length, q("#epSelIsl,.ep-selbar").length].join("|") }; });
      const el = Date.now() - t0;
      if (s.done && s.done.route === route) { if (s.done.failed) res.failed = s.done.failed; await p.waitForTimeout(1800); break; }
      same = s.sig === last ? same + 1 : 0; last = s.sig;
      if (!s.flag && same >= 6 && el > Math.max(3500, 0.6 * L)) break;
      if (el > (s.flag ? 60000 : 2.5 * L + 6000)) { res.slow = true; break; }
    }
    await p.mouse.move(1439, 450);
    await p.evaluate(() => document.fonts && document.fonts.ready);
    await p.waitForTimeout(250);
    /* a dialog is cut out with a margin, so it is readable in the side panel; everything else is the whole window */
    const clip = await p.evaluate(() => {
      const d = [].slice.call(document.querySelectorAll(".ep-dlg")).filter(e => e.offsetParent || getComputedStyle(e).position === "fixed").pop();
      if (!d) return null; const r = d.getBoundingClientRect(); if (r.width < 120 || r.height < 80 || r.width > innerWidth - 80) return null;
      const m = 36, x = Math.max(0, Math.round(r.left - m)), y = Math.max(0, Math.round(r.top - m));
      return { x, y, width: Math.min(innerWidth - x, Math.round(r.width + m * 2)), height: Math.min(innerHeight - y, Math.round(r.height + m * 2)) };
    });
    await p.screenshot(Object.assign({ path: path.join(OUT, snap.key + "__" + route + ".png"), type: "png" }, clip ? { clip } : {}));
    res.ok = true; res.dialog = !!clip; if (errs.length) res.errors = errs.slice(0, 3);
  } catch (e) { res.error = String(e.message).split("\n")[0].slice(0, 200); }
  try { await ctx.close(); } catch (e) {} return res;
}

(async () => {
  const jobs = []; SNAPS.forEach(s => ROUTES.forEach(r => jobs.push([s, r])));
  const out = []; let i = 0;
  /* every worker has a browser of its own: pages of one browser share a process, and these builds keep one busy */
  const worker = async () => { const browser = await chromium.launch(); try { while (i < jobs.length) { const j = jobs[i++]; const r = await shoot(browser, j[0], j[1]); out.push(r); console.log((r.ok ? "ok   " : r.skip ? "skip " : "FAIL ") + r.key + " " + r.route + (r.failed ? " (step failed: " + r.failed + ")" : "") + (r.error ? " " + r.error : "") + (r.slow ? " (slow)" : "")); } } finally { await browser.close(); } };
  await Promise.all(Array.from({ length: PAR }, worker));
  const jf = path.join(OUT, "shots.json"); let prev = []; try { prev = JSON.parse(fs.readFileSync(jf, "utf8")); } catch (e) {}
  const keyOf = r => r.key + "__" + r.route, seen = new Set(out.map(keyOf));
  fs.writeFileSync(jf, JSON.stringify(prev.filter(r => !seen.has(keyOf(r))).concat(out), null, 1));
})();
