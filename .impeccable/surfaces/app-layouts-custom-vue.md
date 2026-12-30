---
version: 1
slug: "app-layouts-custom-vue"
primary_target: "app/layouts/custom.vue"
related_targets: ["app/components/layout/app-bar.vue","app/components/layout/nav-drawer.vue","app/components/layout/menu-list.vue"]
---

# App shell (layouts/custom.vue)

Scope: the signed-in app shell (top bar, admin side menu, page frame) used by every page with layout "custom". Mode: Operate.
Audience: CSE staff (launch systems) and admins/IT (manage), equal weight. Desktop first, phones must work.
Constraints: CSE logo and name stay; Lao/English; no loud or flashy colour; colours from constants/theme.ts + tokens.css; text in locales.
Confirmed answers: side menu only for admins (non-GENERAL roles); top bar holds ລາວ/EN switch and user menu with logout; breadcrumb later removed and the user name added to the header at the user's request (2026-12-30). User chose the category standard ("The usual"); quality bar: Google Workspace Admin, Microsoft 365 admin, Vercel / Linear, Atlassian.

## Direction contract

THESIS: The shell is the category standard executed at full craft: a quiet white frame that tells you where you are and gets out of the way. It refuses decoration in the chrome (gradients, gold footer, coloured drawer) that the old shell wore.

OWN-WORLD: White top bar and white side menu on a cool light-grey page ground, one hairline border between regions. CSE blue (#2b6ba0) only for the active menu item, primary buttons and focus. Neutral grey type ramp, the app's existing type pair kept on purpose (user decision 2026-12-30): a Latin sans with Noto Serif Lao, because looped Lao is the formal convention staff know, 8px spacing grid, 8px radii, no shadows on chrome.

STORY: Staff land on home, see their name, search and open a system; they never see admin menus. Admins see the side menu grouped by main menu, always know the current page from the active side-menu item, switch language, and sign out from the user menu.

FIRST VIEWPORT: 64px top bar: menu toggle (admins only), CSE logo, open space (breadcrumb removed at the user's request, 2026-12-30), then right: ລາວ/EN segmented switch and the user's name and team beside the avatar (avatar only on phones), opening a menu (name, team, user id, logout). Left: 256px white menu for admins, grouped with small grey headers, active item filled CSE blue with white text. Main content on #f5f7f9 with 24-32px padding.

FORM: The usual (canon), category standard; seed:29710f0b5e35a342.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
