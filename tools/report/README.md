# Change tree: daily update

The change tree is the page `tree/index.html`, opened from the prototype with the **Change tree** button.
It shows one working week (Monday to Friday). A day switch shows the state at the end of that day against the
start of the week (the last build before Monday); what was done on the selected day is bright, earlier days are dimmed.

| File | What it is | Who writes it |
|---|---|---|
| `tree/index.html` | the page | by hand, rarely |
| `tree/data.js` | the tree: nodes, states, and for every node what changed on which day; a short summary per day | Claude, every day |
| `tree/week.js` | days, builds, screenshots per route | `pack.py` |
| `tree/img/<monday>/` | screenshots of the week (WebP) | `pack.py` |
| `tree/img/p_*.jpg` | screenshots of thingsboard.cloud | by hand |
| `tree/plan.js`, `tree/intro.js` | the planned layer; the "About" popup | by hand, when they go stale |
| `tree/.snap/` | builds of the days, scratch (not in git) | `report.js snap` |

## The daily update (for Claude, in the evening of a working day)

Two machines are involved: the repo with its git history is on the designer's computer; the screenshots are made
in the cloud workspace (Playwright and Pillow are there). Only the builds and a few small files travel between them.

1. **On the computer, in the repo:** `node tools/report/report.js snap`
   It prints the week, the days with their last commits, the commits of today, and `need`: the builds that have no
   screenshots yet (normally only today). It writes those builds to `tree/.snap/<key>.html` and `tree/.snap/meta.json`.
   If it says `newWeek: true`, do step 1a first.

   1a. **Monday (new week):** `node tools/report/report.js rollover`. Last week's "new" becomes "was", changes are
   cleared, `days` is emptied. Move last week's folder `tree/img/<last monday>/` out of the repo
   (`git rm -r --cached` it and move it to `_to_delete/`), then run `snap` again: `need` now lists `base` and today.

2. **Copy to the cloud workspace:** `tree/.snap/meta.json`, the `tree/.snap/<key>.html` files listed in `need`,
   `tree/data.js`, `tree/week.js`, `tree/index.html`, `tree/config.js`, `tree/plan.js`, `tree/intro.js`, `tools/report/*`, and the
   pictures printed by `node tools/report/report.js latest` (the newest picture of every route, about 45 small files;
   `pack.py` compares today's pictures with them). Keep the same folder layout (`<work>/tree/…`, `<work>/tools/report/…`).

3. **In the cloud workspace:**
   ```
   node tools/report/shots.js --out raw --clock <clock from meta.json> --routes $(node tools/report/report.js routes) \
        --snap d3=tree/.snap/d3.html            # one --snap per key in `need`
   python3 tools/report/pack.py --tree tree --raw raw --meta tree/.snap/meta.json
   ```
   `shots.js` opens every route of the build (`index.html#go-<route>`) on a fresh page, 1440×900, with the clock
   started at the same moment for every page. One build takes 6 to 10 minutes; run it in the background and poll.
   `pack.py` keeps a picture only where it differs from the day before (up to 400 differing pixels are treated as
   noise), writes `tree/week.js` and lists the new files.
   Look at its `PROBLEMS` list: a route whose step failed shows the wrong screen. Fix the route in
   `tools/app-v2.js` (search for "deep links"), rebuild, commit, and start again from step 1.

4. **Write the day into `tree/data.js`** (Ukrainian; names of the product's UI stay English):
   - `days["<today>"]`: 3 to 6 short lines, what was done today, for a reader who did not see the commits;
   - for every node touched today: `changes.push(["<today>", "what changed"])`; new states get
     `["text", "new", "", "<today>"]`; a new screen or dialog is a new node with `status: "new"`, `since: "<today>"`
     and, if it can be opened by a deep link, `go: "<route>"` (add the route to the prototype first);
   - a removed screen: `status: "gone"`, `since: "<today>"`.
   Sources: the commits of today (printed by `snap`), and the list of screens whose picture changed (printed by `pack.py`).
   Write only what the prototype really does; do not describe plans as done. A purely global restyle goes to a node
   under "Спільні правила", not to every screen.
   Then `node tools/report/report.js check` (it must print `data.js: ok`).

5. **Look at the page** (`tree/index.html`, served over http or opened as a file): the new day is selected, the tree draws,
   a touched node opens with the new screenshot first.

6. **Copy back to the repo on the computer:** `tree/data.js`, `tree/week.js`, the new files in `tree/img/<monday>/`
   (and `tree/plan.js`, `tree/intro.js` if they were edited). Commit: `Change tree: <day>`. The designer pushes himself.

## Rules

- A working day ends at 04:00 Kyiv time, so late-night commits belong to the evening before.
- A day without commits shows the build of the day before; a day that has not come yet is disabled in the switch.
- Screenshots are repeatable: the same clock start, blocked network, local fonts, lossless WebP. Do not change the
  viewport or the clock of the week in the middle of a week, or every screen will look "changed".
- The repo is public: no real access tokens, e-mails or customer data in the data or the pictures.
- Nothing is deleted on the computer without the designer's permission; files to remove go to `_to_delete/`.
