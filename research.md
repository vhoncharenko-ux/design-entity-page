# Entity page — research and direction

Goal (agreed): **one entity page template for all entities, easier to use**; it lives both as the side panel and as the full page; new patterns are allowed where they clearly help. Input: `audit.md` (19 inconsistencies). Output: versions A / B / C / D in `index.html` (dock → A/B → Version).

## 1. How others do it

| Product / system | Header & actions | Summary | Sections / tabs | Edit | Panel vs page |
|---|---|---|---|---|---|
| **AWS Cloudscape** (details page, details page with tabs, split view) | Title = resource name, matches the last breadcrumb; whole-resource actions (Edit, Delete) in the header | "Details summary container" with key-value pairs, stays visible above tabs | Tabs only for long, separable content; **first tab = details; ≤ 7 tabs**; order by frequency; never disable tabs | Page edit or in-context buttons per container | Split panel for quick browsing; **never replaces the details page** |
| **Azure portal** (resource blade) | Command bar on top of every resource | **Essentials**: key properties at the top of the overview | Service menu on the left for many sections | Per section | Blades / full pages |
| **Carbon / SAP Fiori** (page header) | Few visible actions; the rest collapse into an **overflow menu** by priority; page actions affect the whole page | Optional key info in the header | Tabs as the header's last row | — | — |
| **Cumulocity IoT** (device details, closest competitor) | Name on top; tab actions + **More…** menu | Info tab = dashboard of cards (status, device data, alarms, groups, location) | **Dynamic tabs**: shown only when the device supports them | **Per card** (Edit → ✓ save), status fields read-only | Full page |
| **Stripe** (customer detail) | Most used actions in the header | — | **Two columns**: dynamic data in the main column, static details & metadata in the side column | Per block | Full page |
| **Datadog** (hosts) | — | Summary on top of the panel | Sections inside the panel | — | **Side panel** from the list, with links to full views |
| **GitHub Primer** (delete pattern) | High-impact delete in a **danger zone**; low-impact delete in a menu with danger styling | — | — | Friction matches blast radius | — |
| **PatternFly** (inline edit) | — | — | — | Switch read → edit **in place** (field, section or page) without a modal or new page | — |

Research guidance on tabs (NN/g "Tabs, used right"): keep tabs few, **one row, no carousel / horizontal scrolling** (hidden tabs are rarely discovered), most used first, short labels; don't hide critical content in non-default tabs. Windows UX guide: don't scroll horizontal tabs. Material: a FAB is for the screen's primary *constructive* action — not a good fit for Edit on a details page.

## 2. What this means for ThingsBoard

| # | Principle | Fixes audit |
|---|---|---|
| P1 | **Header = identity + 1–2 key actions + ⋮.** Title, entity type, status. Only entity-specific primary actions as buttons (e.g. Device: Check connectivity); `Manage …` grouped into **Manage ▾**; everything else in **⋮**; **Delete last, red, after a divider**. | #7, #8, #10 |
| P2 | **Summary above tabs** (key-value): profile, owner/customer, state, created, **ID with copy icon**. Copy buttons disappear. | #17, #19, #13 |
| P3 | **At most 5 tabs, one row, no scroll arrows, no "More".** Details · Data · Alarms · Relations · Activity, same order for every entity. Siblings become a segmented switch inside the tab: *Data* (Attributes · Latest telemetry · Calculated fields), *Alarms* (Alarms · Alarm rules), *Activity* (Events · Audit logs · Downlinks · Version control); entity-specific config (Transport configuration, Device provisioning, API keys) is a sub-view of *Details*. A tab with one member takes its name. Tabs that don't apply are hidden, not reordered. | #2, #11, #12 |
| P4 | **Edit in place, per section.** `Edit` in the section header turns only that section into inputs with Cancel / Save; tabs, summary and actions stay. No FAB. | #3, #4 |
| P5 | **Panel = quick look, page = work.** Panel: summary + tabs, `Open` icon to the page. Page: full width, no fixed-width card. | #1, #5 |
| P6 | **Same blocks for every entity**: sections with titles (General, Connection, …), same field naming (`Name`), same button copy. | #14, #15, #18 |

## 3. Directions (in the prototype)

| Version | Idea | + | − |
|---|---|---|---|
| **A · Summary + grouped tabs** ⭐ recommended | P1–P6 on today's structure: new header, summary strip, ≤ 5 grouped tabs, sections with inline edit. Panel and page share it. | Closest to the platform and to Cloudscape/Azure; one template fits all 11 entities; cheapest to build (same components). | Data, alarms, activity still one click away; summary needs a per-entity field list. |
| **B · Two columns (page)** | As A, but on the page Details move to a **right column** (Stripe pattern), the left column has the tabs; first tab *Overview* (telemetry snapshot, active alarms, recent activity). Panel = A. | Details always visible while looking at data; good for Device, Asset, Edge, Customer. | Weak for config-only entities (profiles, role, converter) — the right column stays short and Overview has little to show; more layout work. |
| **C · Side navigation (page)** | As A, but on the page all sections are listed in a **vertical nav** grouped by General / Data / Alarms / Connections / History — no merging needed. Panel = A. | Every section visible at once, scales to any number of sections (Customer, Edge, profiles). | Feels like settings rather than a monitoring view; nav takes ~220 px; panel and page differ more. |
| **D · Rows** (added 27.11; the drawer from *Episodes prototype v3*, panel variant "proposal" + "⋮ menu") | Header: entity icon, name + status, type under it; all actions in ⋮. No summary strip. Details as **rows "label \| value"** in sections with icon titles; **Edit mode** for the whole Details tab → Cancel / Save (Save on after the first change), tabs stay. | Same look as Episodes (consistency across the platform); rows read well; one Save. | Key fields only on Details (gone on Data / Alarms); long edit forms for big entities (Customer: 14 rows); primary actions hidden in ⋮. |

Why A first: it closes 16 of 19 audit items with existing Angular Material components, keeps one mental model across panel and page, and B / C can be added later as page layouts on top of the same blocks.

## 4. Open questions for product
- Which tabs are missing on purpose (e.g. Events on Asset / Customer, Version control on User / Edge)? A hides tabs that don't apply — the list must be confirmed.
- Which actions are primary per entity (proposal in the prototype: Device — Check connectivity; Edge — Sync Edge; User — Login as user; Integration — none).
- Can Delete move into ⋮ everywhere (one more click), or should high-impact entities (Customer, Edge) get a danger zone in Details instead?

## Sources
- [Cloudscape — Details page](https://cloudscape.design/patterns/resource-management/details/details-page/) · [Details page with tabs](https://cloudscape.design/patterns/resource-management/details/details-page-with-tabs/) · [Split view](https://cloudscape.design/patterns/resource-management/view/split-view/) · [Global actions](https://cloudscape.design/patterns/general/actions/global-actions/)
- [Azure portal — Declarative resource overview (Command bar, Essentials)](https://github.com/Azure/portaldocs/blob/master/portal-sdk/generated/portalfx-declarative-overview.md)
- [Carbon — Menu buttons](https://carbondesignsystem.com/components/menu-buttons/usage/) · [SAP Fiori — Header actions](https://www.sap.com/design-system/btp/patterns/actions-horizon/header-actions/usage)
- [Cumulocity — Viewing device details](https://cumulocity.com/docs/device-management-application/viewing-device-details/)
- [Stripe — Updates to the customer detail page](https://support.stripe.com/questions/updates-to-the-customer-detail-page) · [Stripe Apps DetailPage](https://docs.stripe.com/stripe-apps/components/detailpage.md?app-sdk-version=9)
- [Datadog — Infrastructure list side panel](https://datadoghq.com/blog/infrastructure-list-update-datadog)
- [Primer — Delete pattern](https://primer.style/product/scenario-patterns/delete) · [Smashing — Dangerous actions](https://www.smashingmagazine.com/2024/09/how-manage-dangerous-actions-user-interfaces)
- [PatternFly — Inline edit](https://www.patternfly.org/components/inline-edit/design-guidelines)
- [NN/g — Tabs, used right](https://www.nngroup.com/articles/tabs-used-right/) · [Windows UX — Tabs](https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/ctrl-tabs)
- [Material — FAB](https://m2.material.io/develop/ios/components/fabs)
