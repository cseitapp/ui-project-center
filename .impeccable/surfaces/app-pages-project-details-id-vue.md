---
version: 1
slug: "app-pages-project-details-id-vue"
primary_target: "app/pages/project/details/[id].vue"
related_targets: ["app/pages/project/addNew/[id].vue"]
---

# Surface: project details + project form

Scope: app/pages/project/details/[id].vue (record page) and app/pages/project/addNew/[id].vue (add/edit form).
Mode: Operate. Audience: ADMIN / DEV of CSE Project Center (desktop first, phone sometimes).
Job: one place per system to reach user/role/menu setup, keep deploy facts current, see and edit who is responsible, choose which units (branch / section / team) see the system on home, and keep its documents.
Constraints: Lao + English via locales; colours from tokens.css/theme.ts; DESIGN.md world unchanged; existing role rules (setup links for ADMIN, or DEV on other systems).
Confirmed answers (2026-12-30): all five jobs are frequent; units must really filter home, any level; after creating a system go to its details.

## Direction contract

THESIS: A system's record reads like a project settings page: a sticky list of its parts on the left, each part a full-width section on the right. It refuses the dashboard of equal blue-headed cards.

OWN-WORLD: The shell's quiet world: #f5f7f9 page, white sections with 1px #e3e8ed hairlines and 10px radius, #2b6ba0 only for the primary action, the active nav item and links; PROD chip tinted primary; counts in small grey pills; mono for codes, servers and versions.

STORY: The admin sees which system this is and its state at once, jumps from the left list to deploy, people, units or documents, edits in place through dialogs, and leaves through the setup links to users, roles and menus.

FIRST VIEWPORT: Back link; header row with 48px icon tile, 24px Lao name, mono code chip, status dot, English name below, "Open system" and primary "Edit" on the right. Below, a 200px sticky section list with counts and three setup links, beside the Overview key-value strip and the Deploy table.

FORM: Left section list + stacked full-width sections, position 3 of the grounded list; seed:12a9c3cd289ff0fc

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Signature interaction: the section list tracks scroll (current section highlighted) and clicking a part scrolls smoothly to it; on phones the list becomes a horizontal scrolling tab strip.
Form page: single 720px white card in the same language, two groups (system details; classification with segmented controls), live icon preview, actions bottom right.
