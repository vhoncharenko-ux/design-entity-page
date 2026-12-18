# Entity page — UX audit

Analysis of entity pages in ThingsBoard (the details page/panel you open for a single entity: device, asset, customer, edge, etc.).
Goal: inventory what each entity page contains and find inconsistencies, as the basis for a unified entity page redesign.

## Structure
- `index.html` — interactive prototype, single self-contained file. Baseline: entity pages as on thingsboard.cloud today — Device, Asset, Device profile, Asset profile, Customer, User, Role, Integration, Data converter, Calculated field, Edge: list + entity details (side panel, details page, edit mode, all tabs with demo data). Open it in a browser; the dock at the bottom right: Spacing / Styles inspectors, Task, Reset, platform navigation, Entity window (open by default, drag by the title, × to close, first dock button to show it again; the platform side menu switches too), **A/B** (Version; Screen: List / Side panel / Details page; Mode: View / Edit), hide controls.
- `tools/` — how `index.html` is built: `python3 tools/build.py`. The technical kit (platform CSS, shell, dock, inspectors, v5 upgrade to real Angular Material DOM, animations) is taken from `../edge-management-ui/index.html`; the app layer is `tools/entities.js` (tabs, actions, fields, list columns of each entity, recorded from the platform), `tools/app.js` (one engine for all entities) and `tools/ep.css`.
- `audit.md` — the audit: entity × block matrix, inconsistencies, priorities.
- `research.md` — how others build detail pages (Cloudscape, Azure, Cumulocity, Stripe, Datadog, Primer, PatternFly, NN/g), principles P1–P6 and three directions. In the prototype: **A/B → Version**: Current · A · Summary (recommended) · B · Columns · C · Side nav · D · Rows (the drawer from Episodes prototype v3). The new version code is `tools/app-v2.js`.
- `screenshots/` — screenshots from a live instance, named `<entity>-<surface>.jpg`.

## Scope
Device, Asset, Entity View, Customer, User, Edge, Dashboard, Rule chain, Device profile, Asset profile, and other entities with a details page.

Source: live ThingsBoard instance (UI as of Nov 2026).

Design research only — not production code.

## Change tree (18.12)
- `tree/` is a separate page with its own data and screenshots: `tree/index.html`, `data.js`, `plan.js`, `intro.js`, `img/`. None of it is in the prototype code.
- The tree button in the bottom tools bar opens it over the prototype; "Open in prototype" in a node closes the tree and goes to that screen (`index.html#go-<route>`).
- `tree/config.js` says where the prototype is relative to the tree (`../index.html` here).
