# Entity pages — UX audit (inconsistencies)

Source: thingsboard.cloud (PE), Tenant administrator, viewport 1600×1000, 27 Nov 2026.
Method: opened the first entity in every list from the side menu, recorded tabs / actions / fields of the details panel, plus screenshots in `screenshots/`.

**Two surfaces exist for one entity:**
- **Details panel** — right-side drawer over the list (click a row).
- **Details page** — "Open details page" button; full route like `/entities/devices/all/<id>`. It is the *same* component placed in a fixed-width card, not a separate layout.

## 1. Tabs matrix

✓ = tab present. Order shown is the default order unless noted.

| Tab | Device | Asset | Customer | User | Edge | Role | Integration* | Converter | Device prof. | Asset prof. | Calc. field |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Details | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Attributes | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | | |
| Latest telemetry | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | | |
| Calculated fields | ✓ | ✓ | | | | | | | ✓ | ✓ | |
| Alarm rules | ✓ | ✓ | ✓ | | | | | | ✓ | ✓ | |
| Alarms | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | | |
| Events | ✓ | | | | ✓ | ✓ | ✓ | ✓ | | | ✓ |
| Relations | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | | |
| Audit logs | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Version control | ✓ | ✓ | ✓ | | | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Entity-specific | | | | API keys | Downlinks | | | | Transport configuration, Device provisioning | | |
| **Total** | 10 | 9 | 8 | 7 | 8 | 8 | 8 | 8 | 7 | 5 | 2 |

\* Integration order differs: Details, Events, Relations, Audit logs, Version control, **Attributes, Latest telemetry, Alarms** (telemetry tabs moved to the end).

Edge management: Agent profile — Details, Application profiles & bulk actions, Audit logs. Agent application — Details only.

## 2. Actions matrix (Details tab, read mode)

| Entity | Buttons | Count |
|---|---|---|
| Device | Open details page · Manage credentials · Manage owner and groups · Check connectivity · Delete device · Generate dashboard with AI · Copy device Id · Copy access token | 8 |
| Asset | Open details page · Manage owner and groups · Delete asset · Copy asset Id | 4 |
| Customer | Open details page · Manage users · Manage customers · Manage assets · Manage devices · Manage entity views · Manage edges · Manage agents · Manage dashboards · Manage owner and groups · Delete customer · Copy customer Id | 12 |
| User | Open details page · Disable User Account · Login as Customer User · Manage owner and groups · Delete user · Copy user Id (+ conditional: Enable User Account, Display activation link, Resend activation) | 6–9 |
| Edge | Open details page · Manage user / asset / device / entity view / dashboard groups · Manage scheduler events · Manage rule chains · Manage integrations · Manage owner and groups · Delete edge · Copy Edge Id · Copy Edge key · Copy Edge secret · Sync Edge · Managed application · Install & Connect Instructions | 17 |
| Role | Open details page · Delete role · Copy role Id | 3 |
| Integration | Open details page · Delete integration · Copy integration Id | 3 |
| Converter | Open details page · Export converter · Delete converter · Copy converter Id | 4 |
| Device / Asset profile | Open details page · Export … profile · Make … profile default · Delete … profile · Copy … profile Id | 5 |
| Calculated field | Open details page · **Export** · **Delete** (no Copy Id) | 3 |
| Agent profile | Open details page · Make agent profile default · **Delete profile** · Copy **Profile** Id | 4 |
| Agent application | Open details page · Update · Restart · Upgrade · Delete (icon + text style) · Copy **Application** Id | 6 |

Header controls are the same everywhere: help (?), close (×), edit FAB (pencil) → in edit mode: decline (×) / save (✓).

## 3. Inconsistencies

Severity: **H** — affects navigation or causes mistakes; **M** — noticeable, slows users; **L** — copy/polish.

### Structure & layout
1. **H — Details page doesn't use the page.** "Open details page" shows the same panel in a ~50% wide card; tabs still overflow with scroll arrows at 1600 px while half the screen is empty. (`device-details-page.jpg`)
2. **H — Tabs overflow in the panel.** Device shows ~6 of 10 tabs; Events, Relations, Audit logs, Version control are hidden behind the arrow. No overflow menu, no indication of how many are hidden.
3. **H — Edit mode is modal and hides context.** Pencil FAB switches the panel into edit mode: tabs and all action buttons disappear; only the form is left. Users can't check attributes while editing. (`device-panel-edit-mode.jpg`)
4. **M — Edit FAB overlaps the header.** The orange FAB sits on the boundary of header and tab strip and covers the right tab-scroll arrow.
5. **M — Panel hides the list.** The drawer covers ~55% of the width; list columns behind it are cut (e.g. Edges list shows only Created time, Name, Edge type). Moving between entities = close panel → scan list → reopen.
6. **M — Not every entity has a details panel.** Dashboards and Rule chains open the editor directly on row click; Widgets open the widget editor. The "entity page" concept doesn't apply to them, so there is no place for their attributes/relations/audit logs from the list.

### Actions
7. **H — Flat wall of equal-weight buttons.** All actions are the same outlined button style, wrapping into rows: Edge 17 (pushes the form below the fold), Customer 12. No primary/secondary grouping, no overflow menu. (`edge-panel.jpg`, `customer-panel.jpg`)
8. **H — Destructive action not separated.** "Delete …" sits in the middle of the row with the same style as safe actions (Device: between "Check connectivity" and "Generate dashboard with AI").
9. **M — Two button styles side by side.** Outlined text buttons for actions + filled-icon "Copy …" buttons in a separate row; Agent application uses icon+text buttons — a third style.
10. **M — "Manage …" actions mix two meanings.** On Customer they open related-entity lists (users, devices…); on Edge they assign groups; "Manage owner and groups" is ownership. Same verb, different results.

### Tabs
11. **M — Tab sets differ without a visible rule.** Role has Attributes / Latest telemetry / Alarms / Events; Customer has no Events and no Calculated fields; Asset has no Events; User and Edge have no Version control. Some may be intentional (platform limits) — *needs product check* before unifying.
12. **M — Tab order differs.** Integration puts Attributes / Latest telemetry / Alarms after Version control; everywhere else they follow Details.
13. **L — Subtitle duplicates tab.** Header subtitle "Device details" + first tab "Details" on the same screen.

### Fields & forms
14. **M — Different form styles.** Device/Asset/Customer use a flat list of fields; Calculated field, Role (Permissions), Integration use card sections with titles and expanders.
15. **L — Primary name field has different labels.** Name (most) · Title (Customer, Calculated field) · Email (User) · Profile name (Agent profile).
16. **L — Field order differs between twin entities.** Device: Name → Device profile → Label. Asset: Name → Label → Asset profile.

### Copy (UX writing)
17. **L — Casing:** "Copy device Id" vs "Copy **E**dge Id" / "Copy **P**rofile Id" / "Copy **A**pplication Id"; "Disable **U**ser **A**ccount" in title case; "Id" vs standard "ID".
18. **L — Object in labels:** "Delete device / Delete asset" vs "Delete" (Calculated field) vs "Delete profile" (Agent profile, not "Delete agent profile"); "Export" vs "Export converter".
19. **L — Missing Copy Id** on Calculated field (every other entity has it).

## 4. What's consistent (keep)
- One shared component (`tb-entity-details-panel`) for all entities → a redesign can be applied once.
- Same header controls (help, close, edit FAB) and same "Open details page" entry point.
- Reference fields (Device profile, Asset profile, Asset in CF) are clickable links in read mode.
- Common tab core: Details → Attributes → Latest telemetry → Alarms → Relations → Audit logs.

## 5. Not covered yet
- Entity views, OTA packages, Scheduler events, Gateways, Emulators — no entities in this tenant.
- Integration screenshot (browser blanked the capture, likely due to the password field); its tabs/actions are recorded above.
- Customer-user perspective, dark mode, narrow screens, non-Details tabs content (Attributes / Telemetry / Alarms tables).

## 6. Suggested next steps
1. Confirm with product which tab differences are intentional (#11).
2. Decide the target surface: improved panel vs. a real full-width entity page (#1, #5).
3. Define an action model: primary actions, overflow menu, separated destructive action (#7–#10).
4. Copy pass on labels — quick win (#15–#19).
