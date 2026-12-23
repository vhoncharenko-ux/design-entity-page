#!/usr/bin/env node
/* Change tree (tree/): the helper for the daily update. No dependencies; `snap` and `rollover` need git, so they run in the repo.
     node tools/report/report.js snap [--date 2026-12-23]   which builds are needed for the week; writes them to tree/.snap/ with meta.json
     node tools/report/report.js routes                     the routes to shoot, comma separated (from tree/data.js)
     node tools/report/report.js latest                     the newest picture of every route (files to copy along for comparison)
     node tools/report/report.js check                      looks for mistakes in tree/data.js against tree/week.js
     node tools/report/report.js rollover [--date ...]      starts a new week: this week's "new" becomes "was", changes are cleared
   The whole procedure is in tools/report/README.md. */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "../.."), TREE = path.join(ROOT, "tree"), SNAP = path.join(TREE, ".snap");
const args = process.argv.slice(2), cmd = args[0], opt = k => { const i = args.indexOf("--" + k); return i < 0 ? null : args[i + 1]; };
const TZ = "Europe/Kyiv", SHIFT_H = 4;   /* a working day ends at 04:00 Kyiv time: a commit made after midnight still belongs to the evening before */

function loadJs(file, name) { if (!fs.existsSync(file)) return null; const s = fs.readFileSync(file, "utf8"), i = s.lastIndexOf("window." + name + " = "); if (i < 0) throw new Error(file + ": window." + name + " not found"); return JSON.parse(s.slice(i + name.length + 10).replace(/;\s*$/, "")); }
/* arrays of plain values stay on one line, so data.js reads like a list and diffs stay small */
function fmt(v, ind) {
  const pad = "  ".repeat(ind);
  if (Array.isArray(v)) { if (v.every(x => x === null || typeof x !== "object")) return JSON.stringify(v).replace(/","/g, '", "'); return "[\n" + v.map(x => pad + "  " + fmt(x, ind + 1)).join(",\n") + "\n" + pad + "]"; }
  if (v && typeof v === "object") { const ks = Object.keys(v); if (!ks.length) return "{}"; return "{\n" + ks.map(k => pad + "  " + JSON.stringify(k) + ": " + fmt(v[k], ind + 1)).join(",\n") + "\n" + pad + "}"; }
  return JSON.stringify(v);
}
const DATA_HEAD = `/* Change tree data: the tree of screens, and for every node what changed on which day of the current week.
   Written by hand (by Claude, from the commits of the day); tools/report/report.js rollover resets it on Monday. Plain JSON after "window.REPORT = ".
   week:   Monday of the week, the same as in week.js.
   days:   { "2026-12-21": ["short summary line", ...] } - what was done that day, shown in "Day summary".
   node:   id, label, kind ("screen" page or panel | "part" tab or section | "modal" dialog, menu, wizard | "rule" shared UI rule),
           status ("was" existed at the start of the week | "new" added this week | "gone" removed this week), since (the day, for "new" and "gone"),
           note, go (route of the prototype, index.html#go-<route>, or a list of routes: one screenshot per route and day),
           changes [[day, text]], states [[text, "was" | "new", "ab" or "", day]] ("ab" = an A/B design variant still to be chosen; day for "new"),
           platform [[file in img/ without .jpg, caption]] (thingsboard.cloud; access tokens and the tenant e-mail are masked), platformNote, children.
   Texts are Ukrainian; names of the product's UI stay English. */
`;
function saveData(R) { fs.writeFileSync(path.join(TREE, "data.js"), DATA_HEAD + "window.REPORT = " + fmt(R, 0) + ";\n"); }
const walk = (n, f, p) => { f(n, p); (n.children || []).forEach(c => walk(c, f, n)); };

/* ---------- days ---------- */
const dfmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const workday = unix => dfmt.format(new Date((unix - SHIFT_H * 3600) * 1000));           /* "2026-12-23" */
const addDays = (d, n) => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const mondayOf = d => { const wd = (new Date(d + "T12:00:00Z").getUTCDay() + 6) % 7; return addDays(d, -wd); };
const today = () => opt("date") || workday(Math.floor(Date.now() / 1000));
const git = a => cp.execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });

function weekInfo() {
  const day = today(), week = mondayOf(day);
  const log = git(["log", "-n", "1500", "--format=%h%x09%at%x09%s"]).trim().split("\n").map(l => { const p = l.split("\t"); return { h: p[0], t: +p[1], s: p.slice(2).join("\t"), d: workday(+p[1]) }; });   /* newest first */
  const base = log.find(c => c.d < week);
  const days = [0, 1, 2, 3, 4].map(i => { const date = addDays(week, i), cs = log.filter(c => c.d === date); return { key: "d" + (i + 1), date, commit: cs.length ? cs[0].h : null, commits: cs.length, subjects: cs.map(c => c.s).reverse() }; });
  /* a day without commits shows the build of the day before; a day that has not come yet has no build */
  let last = base ? base.h : null; days.forEach(d => { if (d.date > day) { d.commit = null; return; } if (d.commit) last = d.commit; else d.commit = last; });
  /* the build itself (the blob of index.html) tells whether a day needs new screenshots: a commit that only touches tree/ does not */
  const blob = c => c ? git(["rev-parse", c + ":index.html"]).trim().slice(0, 12) : null;
  days.forEach(d => { d.blob = blob(d.commit); });
  return { week, today: day, clock: week + "T10:00:00Z", base: base ? { commit: base.h, date: base.d, blob: blob(base.h) } : null, days };
}

if (require.main !== module) { /* used as a library */ } else if (cmd === "snap") {
  const info = weekInfo(), W = loadJs(path.join(TREE, "week.js"), "WEEK");
  fs.mkdirSync(SNAP, { recursive: true });
  if (!W || W.week !== info.week) info.newWeek = true;                                 /* run `rollover` first, then shoot everything */
  const have = {}; if (W && W.week === info.week) { have.base = W.base && W.base.blob; (W.days || []).forEach(d => { have[d.key] = d.blob; }); }
  const want = [["base", info.base && info.base.commit, info.base && info.base.blob]].concat(info.days.map(d => [d.key, d.commit, d.blob]));
  info.need = want.filter(x => x[1] && have[x[0]] !== x[2]).map(x => x[0]);
  info.need.forEach(k => { const c = want.find(x => x[0] === k)[1]; fs.writeFileSync(path.join(SNAP, k + ".html"), cp.execFileSync("git", ["show", c + ":index.html"], { cwd: ROOT, maxBuffer: 1 << 28 })); });
  const dirty = git(["status", "--porcelain", "--", "index.html"]).trim(); if (dirty) info.warning = "index.html has changes that are not committed; the snapshot of today is the last commit";
  fs.writeFileSync(path.join(SNAP, "meta.json"), JSON.stringify(info, null, 1));
  console.log(JSON.stringify({ week: info.week, today: info.today, newWeek: !!info.newWeek, base: info.base, need: info.need, days: info.days.map(d => d.date + " " + (d.commit || "-") + " " + d.commits), warning: info.warning }, null, 1));
  const td = info.days.find(d => d.date === info.today); if (td && td.subjects.length) console.log("\nCommits of " + info.today + ":\n- " + td.subjects.join("\n- "));
} else if (cmd === "routes") {
  const R = loadJs(path.join(TREE, "data.js"), "REPORT"), rs = [];
  walk(R.tree, n => { [].concat(n.go || []).forEach(r => { if (rs.indexOf(r) < 0) rs.push(r); }); });
  console.log(rs.join(","));
} else if (cmd === "latest") {
  /* the newest picture of every route: copy these to the cloud workspace too, so pack.py can compare today's pictures with them */
  const W = loadJs(path.join(TREE, "week.js"), "WEEK"), out = [];
  if (W) Object.keys(W.shots || {}).forEach(r => { const s = W.shots[r], k = ["d5", "d4", "d3", "d2", "d1", "base"].find(k => s[k]); if (k) out.push(path.join(TREE, "img", s[k])); });
  console.log(out.join("\n"));
} else if (cmd === "check") {
  const R = loadJs(path.join(TREE, "data.js"), "REPORT"), W = loadJs(path.join(TREE, "week.js"), "WEEK"), errs = [], ids = {};
  const days = W ? W.days.map(d => d.date) : [0, 1, 2, 3, 4].map(i => addDays(R.week, i));
  if (W && W.week !== R.week) errs.push("data.js is for the week of " + R.week + ", week.js for " + W.week);
  Object.keys(R.days || {}).forEach(d => { if (days.indexOf(d) < 0) errs.push("days: " + d + " is not a day of this week"); });
  walk(R.tree, n => {
    if (ids[n.id]) errs.push("id used twice: " + n.id); ids[n.id] = 1;
    if (["was", "new", "gone"].indexOf(n.status) < 0) errs.push(n.id + ": status " + n.status);
    if ((n.status === "new" || n.status === "gone") && days.indexOf(n.since) < 0) errs.push(n.id + ": status " + n.status + " needs since = a day of this week");
    (n.changes || []).forEach(c => { if (days.indexOf(c[0]) < 0) errs.push(n.id + ": change dated " + c[0]); });
    (n.states || []).forEach(s => { if (s[1] === "new" && days.indexOf(s[3]) < 0) errs.push(n.id + ": new state without a day of this week: " + s[0]); if (s[1] !== "new" && s[1] !== "was") errs.push(n.id + ": state status " + s[1]); });
    (n.platform || []).forEach(p => { if (!fs.existsSync(path.join(TREE, "img", p[0] + ".jpg"))) errs.push(n.id + ": platform picture missing: " + p[0]); });
    [].concat(n.go || []).forEach(r => { if (W && !(W.shots || {})[r]) errs.push(n.id + ": no screenshots for route " + r); });
  });
  if (W) Object.keys(W.shots || {}).forEach(r => Object.keys(W.shots[r]).forEach(k => { if (!fs.existsSync(path.join(TREE, "img", W.shots[r][k]))) errs.push("week.js: file missing: " + W.shots[r][k]); }));
  console.log(errs.length ? errs.join("\n") : "data.js: ok"); process.exit(errs.length ? 1 : 0);
} else if (cmd === "rollover") {
  const R = loadJs(path.join(TREE, "data.js"), "REPORT"), week = mondayOf(today());
  if (R.week === week && !args.includes("--force")) { console.log("data.js is already for the week of " + week); process.exit(0); }
  fs.mkdirSync(SNAP, { recursive: true }); fs.copyFileSync(path.join(TREE, "data.js"), path.join(SNAP, "data-" + R.week + ".js"));   /* the last week, kept beside the snapshots (not in git) */
  (function tidy(n) { n.children = (n.children || []).filter(c => c.status !== "gone"); if (!n.children.length) delete n.children; n.status = "was"; delete n.since; delete n.changes;
    if (n.states) n.states = n.states.map(s => [s[0], "was"].concat(s[2] === "ab" ? ["ab"] : [])); (n.children || []).forEach(tidy); })(R.tree);
  R.week = week; R.days = {};
  saveData(R); console.log("data.js: new week " + week + ". Every node is \"was\"; week.js is rebuilt by pack.py from scratch.");
} else { console.log("usage: node tools/report/report.js snap | routes | latest | check | rollover"); process.exit(2); }
module.exports = { fmt, saveData, loadJs, DATA_HEAD };
