# Entity page — UX audit

Analysis of entity pages in ThingsBoard (the details page/panel you open for a single entity: device, asset, customer, edge, etc.).
Goal: inventory what each entity page contains and find inconsistencies, as the basis for a unified entity page redesign.

## Structure
- `index.html` — interactive prototype, single self-contained file. Baseline: **Devices** list + entity details (side panel, details page, edit mode, all tabs with demo data) as on thingsboard.cloud today. Open it in a browser; the dock at the bottom right: Spacing / Styles inspectors, Task, Reset, platform navigation, **A/B** (Screen: List / Side panel / Details page; Mode: View / Edit), hide controls.
- `tools/` — how `index.html` is built: `python3 tools/build.py`. The technical kit (platform CSS, shell, dock, inspectors, v5 upgrade to real Angular Material DOM, animations) is taken from `../edge-management-ui/index.html`; the app layer is `tools/device-app.js` + `tools/ep.css`.
- `audit.md` — the audit: entity × block matrix, inconsistencies, priorities.
- `screenshots/` — screenshots from a live instance, named `<entity>-<surface>.jpg`.

## Scope
Device, Asset, Entity View, Customer, User, Edge, Dashboard, Rule chain, Device profile, Asset profile, and other entities with a details page.

Source: live ThingsBoard instance (UI as of Nov 2026).

Design research only — not production code.
