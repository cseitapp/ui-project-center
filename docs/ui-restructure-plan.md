# UI restructure plan

Goal: reorganize the UI code before each page is redesigned. No phase changes how a page
looks or behaves. Each phase is its own commit; `npm test` and `nuxt build` must pass first.

## Findings (2026-12-30)

- 42 store actions repeat the same `new Promise` → `$apiFetch` → check `ERROR_CODE` code.
- Stores call `useNuxtApp()` at module level (works only because `ssr: false`).
- Very large pages: `manage/employee/details/[user].vue` (1833 lines, 7 dialogs),
  `project/menu/[id].vue` (1043), `project/user/[id].vue` (798).
- About 20 `v-dialog`s, each with its own header and buttons; no shared component.
- About 145 lines of Lao text written in code instead of `locales`.
- `plugins/setting.ts` mixes date, amount, file and display helpers; unused `$hello`, `$env`.
- The Vuetify theme sets colors only, no component defaults.
- `.DS_Store` files inside `app/`.

## Target structure

```
app/
  composables/   useApi.ts (one place that calls /api/projectCenter and checks ERROR_CODE)
                 useFeedback.ts, useFormRules.ts, useFormat.ts
  services/      one file per area: project, user, role, menu, org, passcode, employee, file
  constants/     project status and type codes
  stores/        state only; actions call services
  components/
    base/        AppDialog, ConfirmDialog, PageHeader, DataTable, StatusChip
    layout/      AppBar, NavDrawer, AppFooter
    feedback/    alert, loading
    project/ user/ passcode/ employee/ org/
  pages/         thin; put pages together from components
```

## Phases

1. **Foundation**: `useApi` + `services/`, move the 42 store actions onto them, fix the
   module-level `useNuxtApp()`, move constants, remove unused code and `.DS_Store`.
2. **Components**: move folders, add base components. Auto-imported tag names change
   (`<modals-alert>` → `<feedback-alert>`), so every usage is updated.
3. **Split large pages**: employee details into dialog components; project menu and user.
4. **Prepare for redesign**: Lao text into `locales`, theme tokens and Vuetify defaults,
   split CSS into tokens and base.

## Progress

- Phase 1 done (2026-12-30). Moved to phase 4: `$env` stays (pages use it), and the form
  rules and format helpers stay in `plugins/` until their text moves into `locales`.
- Phase 2 done (2026-12-30): folders moved, layout split into `layout/app-bar`,
  `layout/nav-drawer`, `layout/app-footer`; the six modals use `base/dialog-card`.
  `tests/components.test.mjs` fails when a tag names a missing component. PageHeader and
  DataTable move to phase 3, where the split pages first use them; `base/code-to-text`
  already serves as the status chip.
- Phase 3 done (2026-12-30): employee details 1833 → 490 lines (dialogs in `org/`, data
  shaping in `utils/org.ts`), project menu 1043 → 304 (`menu/`), project user 798 → 239
  (`project/`). New shared parts: `base/avatar`, `base/delete-button`,
  `base/table-toolbar`; `base/dialog-card` takes width, flat, max-height. The other table
  pages move onto `base/table-toolbar` in phase 4.
- Phase 4 done (2026-12-30): Lao text moved into `locales` (about 90 new keys, English
  added); only menu data with its own `MENU_NAME_LA` keeps Lao in code, and
  `tests/theme.test.mjs` fails on any other. Colors live in `constants/theme.ts`;
  `assets/css/tokens.css` holds every design value, `base.css` the fonts and utility
  classes, `vuetify.css` the component overrides. All table pages use `base/table-toolbar`.
  Left for the redesign: Vuetify component defaults (about 20 fields set no variant, so
  defaults would change them now); form rules stay in `plugins/required.ts` (templates
  call them as `$textFieldRule`), now with translated messages.

Not in scope: page URLs, layout names, `server/` (token handling), replacing moment.
