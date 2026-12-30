---
name: Project Center
description: CSE's one sign-in for every internal system, and the admin tools that decide who gets which.
colors:
  cse-blue: "#2b6ba0"
  cse-blue-deep: "#08437d"
  surface: "#FFFFFF"
  page-ground: "#f5f7f9"
  hairline: "#e3e8ed"
  hairline-strong: "#c9d2da"
  ink: "#1f2937"
  ink-subtle: "#5f6b7a"
  icon-grey: "#535353"
  hover-wash: "rgba(151, 171, 193, 0.159)"
  signal-red: "#E02B20"
typography:
  body:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
  body-strong:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
  caption:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "12px"
    fontWeight: 400
  label:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0em"
  page-title:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.3
  form-title:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
  section-title:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "16px"
    fontWeight: 700
  hint:
    fontFamily: "SF-Pro, NotoSerifLao-VF, serif"
    fontSize: "13px"
    fontWeight: 400
  data-mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
rounded:
  sm: "6px"
  lg: "8px"
  card: "10px"
spacing:
  xs: "2px"
  sm: "4px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  app-bar:
    backgroundColor: "{colors.surface}"
    height: "64px"
  nav-drawer:
    backgroundColor: "{colors.surface}"
    width: "256px"
    padding: "12px"
  menu-item:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    height: "40px"
  menu-item-hover:
    backgroundColor: "{colors.hover-wash}"
  menu-item-active:
    backgroundColor: "{colors.cse-blue}"
    textColor: "{colors.surface}"
    typography: "{typography.body-strong}"
  menu-group-heading:
    textColor: "{colors.ink-subtle}"
    typography: "{typography.label}"
    padding: "20px 12px 6px"
  user-button:
    textColor: "{colors.ink}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.lg}"
    height: "48px"
  language-switch:
    rounded: "{rounded.lg}"
    typography: "{typography.label}"
    height: "32px"
  user-menu:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    width: "280px"
  page-frame:
    backgroundColor: "{colors.page-ground}"
    padding: "24px"
  record-icon-tile:
    textColor: "{colors.cse-blue}"
    rounded: "{rounded.card}"
    size: "48px"
  code-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.data-mono}"
    rounded: "{rounded.sm}"
    padding: "1px 7px"
  section-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  section-card-head:
    textColor: "{colors.ink}"
    typography: "{typography.section-title}"
    height: "60px"
    padding: "12px 18px"
  section-list:
    width: "200px"
  section-list-item:
    textColor: "{colors.ink-subtle}"
    rounded: "{rounded.lg}"
    height: "38px"
    padding: "0 12px"
  section-list-item-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  button-main:
    backgroundColor: "{colors.cse-blue}"
    textColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    height: "40px"
  button-neutral:
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "40px"
  table-head:
    backgroundColor: "{colors.page-ground}"
    textColor: "{colors.ink-subtle}"
    typography: "{typography.label}"
  env-chip:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  env-chip-prod:
    textColor: "{colors.cse-blue-deep}"
  unit-chip:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    height: "34px"
    padding: "0 6px 0 10px"
  choice-chip-on:
    textColor: "{colors.cse-blue-deep}"
    rounded: "{rounded.lg}"
  form-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    width: "760px"
  form-card-footer:
    backgroundColor: "{colors.page-ground}"
    padding: "14px 24px"
---

# Design System: Project Center

## Overview

**Creative North Star: "The Quiet Frame"**

Project Center's shell is the category standard for an internal admin console, executed at full craft: a white frame that shows who you are and where you are, then gets out of the way. The reference bar is Google Workspace Admin, Microsoft 365 admin, Linear and Jira. The chrome carries no decoration; the work inside the pages is what people came for, and the frame only holds it in place.

The frame is built from three flat planes: a white top bar, a white side menu (admins only), and a cool light-grey page ground, separated by single hairlines rather than shadows or colour blocks. CSE blue is spent sparingly: the active menu item, primary actions, the selected language and keyboard focus. Everything else is a neutral grey ramp. The type pair is the app's own, kept deliberately: a condensed Latin sans paired with looped Noto Serif Lao, because looped Lao is the formal convention staff read every day.

Rejected on purpose: loud or flashy colour, gradients in the chrome, the old dark drawer and the gold footer.

**Key Characteristics:**
- Three flat planes (bar, menu, page ground) divided by 1px hairlines.
- One accent, CSE blue, reserved for "you are here", primary action and focus.
- Lao first, English equal; the looped Lao serif sits beside a condensed Latin sans.
- Dense but calm: 40px menu rows, 64px bar, 8px grid, 8px corners.
- What you see follows your role: staff get the bar only, admins get the side menu too.
- Inside the frame, records are white cards on the page ground: 1px hairlines, 10px corners, quiet tables, one filled blue button per view.

## Colors

A cool, near-monochrome palette of white and blue-greys with a single working blue.

### Primary
- **CSE Blue** (#2b6ba0): The filled active menu item, primary buttons, the selected segment of the language switch, and every focus ring. White text on it passes AA (about 5.6:1).
- **CSE Blue Deep** (#08437d, `--color-primary-dark`): Text on a selected or production tint: the selected type/status chip on the form and the PROD environment chip.
- **Primary Tint** (CSE blue at 10% alpha, `rgb(var(--v-theme-primary), 0.1)`): The 48px icon tile behind a system's icon on the record and form headers. At 8% alpha it fills the 36px icon tile in the system list, the selected choice chip and the PROD chip.

### Neutral
- **Surface White** (#FFFFFF): Top bar, side menu, user menu card. Inside pages (`--color-surface`): record section cards, the form card, the active item of the section list.
- **Page Ground** (#f5f7f9): The content area behind every page; the only tinted plane.
- **Hairline** (#e3e8ed): The single border under the top bar and beside the side menu.
- **Hairline Strong** (#c9d2da): Outlines of controls sitting on white, such as the language switch.
- **Ink** (#1f2937): Menu labels and the user's name.
- **Ink Subtle** (#5f6b7a): Menu group headings and other secondary text, such as the user's team.
- **Icon Grey** (#535353): Resting menu and menu-item icons.
- **Hover Wash** (rgba(151, 171, 193, 0.159)): The translucent blue-grey behind a hovered, inactive menu row.
- **Signal Red** (#E02B20): Destructive or exit actions only; in the shell, the Logout row.

### Named Rules
**The One Blue Rule.** CSE blue marks exactly one thing per region: where you are, what the main action is, or where keyboard focus sits. If two blue fills compete in one view, one of them is wrong.

**The Flat Chrome Rule.** The bar and the side menu are solid white with no gradient, tint or image. Separation comes from the hairline and the grey page ground, never from colour blocks.

**The One Filled Button Rule.** A view has exactly one filled CSE blue button, its main action: Edit on a record, Save on a form or dialog, Add on a list. Every other action is neutral: outlined with a Hairline Strong (#c9d2da) border and Ink text (Open system, Add deployment, Add person, Add unit), or a text button (Cancel, Upload).

## Typography

**Body Font:** SF-Pro, an in-app alias that loads Fira Sans Condensed, for Latin text.
**Lao Font:** Noto Serif Lao (`NotoSerifLao-VF`), the looped formal Lao face, as the fallback that renders all Lao script.

The condensed Latin sans keeps long English menu labels compact; the looped Lao serif carries the formal register staff expect. Both share one family stack (`--font-family`), so a mixed Lao/English line stays on a single baseline.

### Hierarchy
- **Body** (400, 14px, line-height 1.4): Menu labels, user-menu actions, default app text (`--font-size-root`).
- **Body Strong** (600, 14px): The active menu label, and the user's name in the top bar and the user menu.
- **Caption** (400, 12px, Ink Subtle): The user's team, in the top-bar button and the user-menu card.
- **Label** (600, 12px, no tracking, no uppercase): Menu group headings and the ລາວ/EN switch (`--font-size-small`). Also table header cells, the section-list labels and environment chips.
- **Page Title** (700, 24px, line-height 1.3, Ink): The system name on the record page; 20px below 600px.
- **Form Title** (700, 20px, line-height 1.3, Ink): The title of the add/edit form card.
- **Section Title** (700, 16px, Ink): Record section card heads, form group headings and dialog titles.
- **Hint** (400, 13px, Ink Subtle): The hint beside a section title, a person's role and contact, form notes, the status label in the record header.

**Mono Font:** `ui-monospace, SFMono-Regular, Menlo, monospace`, the system's own monospace, at 13px.

**The Real Data Mono Rule.** Mono is for values people copy or compare character by character: the system code, server:port, and version. Labels, names and headings never use it.

## Layout

- **Shell:** Vuetify `v-layout` with a 64px app bar, a 256px navigation drawer for admins, and `v-main` on the page ground.
- **Page frame:** The layout owns page padding: 24px on desktop, 16px below 600px. A page's top-level `v-container` loses its own padding so the frame's padding is the only gutter.
- **Side menu:** 12px inner padding, 40px rows with 2px between them, group headings padded 20px above and 6px below.
- **Breakpoint:** 600px (Vuetify `sm`). Below it the drawer slides over the page and starts closed, the user button shows only the avatar, the logo drops to 28px (36px above), and the language switch moves into the user menu.
- **Rhythm:** Values sit on a 4px-based scale (2, 4, 12, 16, 24px) inside the 8px grid of Vuetify's spacing helpers.
- **Record page** (system details): a back link (14px, Ink Subtle, CSE blue on hover, 14px below), then the header with a hairline under it (20px padding and margin), then a two-column grid: a 200px section list and the section cards, 28px apart. The list is sticky 88px from the top (64px bar plus 24px). Section cards stack with 16px gaps; their content sits 18px from the card edge.
- **Breakpoint:** 960px (Vuetify `md`). Below it the section list becomes a horizontal strip, sticky right under the 64px bar on the page ground with a hairline below, bleeding to the page edge; its labels hide. Section cards then use a 128px scroll margin so a jump lands below bar and strip (88px above 960px).
- **Form page** (add/edit system): one form card, at most 760px wide and centred, with the same back link above it. Groups pad 22px 24px 8px; fields sit in a two-column grid (16px column gap), one column below 600px, where the side padding drops to 16px.

## Elevation & Depth

The fixed chrome is flat. The top bar and side menu are `flat` and use a 1px hairline (`--color-line`) for separation. Depth comes from the tonal step between white chrome and the grey page ground.

**Shadow Vocabulary:**
- Floating overlays only: the user menu card keeps Vuetify's default menu elevation, so a temporary layer reads as lifted above the frame.
- Dialogs (deploy, unit, manager) keep Vuetify's default dialog elevation, the other opening layer.
- Record section cards, the form card and the system-list card are flat (`elevation="0"`) with a 1px hairline. The active section-list item is outlined by a 1px inset hairline ring (`box-shadow: inset 0 0 0 1px var(--color-line)`), which draws a border and casts no shadow.

**The Hairline Not Shadow Rule.** Anything that stays on screen (bar, drawer) is divided by a 1px line, never by a shadow. Only things that open and close may cast one.

## Shapes

Gently rounded corners (8px, Vuetify `rounded="lg"`) on menu rows, the language switch and the user-menu card; avatars are circles. Focus outlines are 2px CSE blue with a 2px offset on menu rows and a 4px offset (4px radius) around the logo. Borders are 1px.

Inside pages the corners step by size:
- **10px** for the large containers that hold a record: section cards, the form card, and the 48px icon tiles in the record and form headers.
- **8px** (`rounded="lg"`) for anything you press or pick: buttons, inputs, dialogs, unit chips, choice chips, section-list items, notes, and the system-list card with its 36px icon tile.
- **6px** (`--radius-sm`) for the small parts: code chips, environment chips and the 24px remove buttons inside unit chips.
- Count pills are fully rounded (10px radius); status dots are 8px circles.

## Components

### Top bar
*A white strip that holds the brand and your identity.* 64px, white, hairline bottom border. Left: menu toggle (admins only, labelled for screen readers) and the CSE logo linking home. Open space between. Right: the ລາວ/EN switch (600px and up) and the user button. The bar carries no page title or breadcrumb. Admins see where they are from the active row in the side menu.

### Side menu (navigation drawer)
*A grouped list that always shows where you are.* 256px, white, hairline right border, admins only. Order: Home, then each main menu as a group heading with its pages, then a Manual group with the user guide.
- **Menu row:** 40px, 8px radius, 20px icon in Icon Grey with 12px gap, Body label in Ink. Hover: Hover Wash fill. Focus: 2px CSE blue outline, 2px offset. Active: solid CSE blue fill, white icon and Body Strong label, `aria-current="page"`; Vuetify's own active overlay is suppressed so the blue stays true. Background and colour change over 150ms ease-out.
- **Group heading:** Label style in Ink Subtle. It names a real group of rows; it is navigation structure, not decoration.

### Language switch
*A two-segment toggle, ລາວ and EN.* Outlined button group, 32px tall, 8px radius, Hairline Strong border, Label type, 44px minimum segment width, no uppercase. The selected segment takes the primary tint. The choice persists and sets the document language.

### User menu
*Identity and exit in one place.* The trigger is a 48px text button with 8px corners. From 600px up it shows the user's name (Body Strong, Ink, ellipsis) over their team (Caption, Ink Subtle), right-aligned, up to 220px wide, with 12px gap to a 36px avatar. On phones it shows the avatar alone. Hover and press use Vuetify's text-button overlay; the button has an accessible "account" label. It opens a 280px white card (8px radius) anchored bottom-end with an 8px offset: 48px avatar, name in Body Strong, team in Caption, and the user ID as a small tonal chip; on phones the language switch sits below; then a divider and two 14px rows, User guide and Logout (Signal Red). Logout asks for confirmation first.

### Buttons
*One filled main action, everything else neutral.* All page buttons are 8px radius with no uppercase (`text-none`); header and form-footer buttons are 40px tall.
- **Main (filled):** CSE blue, white text, `variant="flat"`. Edit on the record page, Save in the form footer and in dialogs, Add on the system list. Its icon inherits white.
- **Neutral outlined:** Hairline Strong (#c9d2da) border, Ink text, Vuetify's outlined hover overlay. Open system (with a trailing open-in-new icon) and every section-card action (Add deployment, Add person, Add unit), each with a leading 1.2rem icon.
- **Text:** Cancel in form footers and dialogs; Upload in document groups as a CSE blue text button.
- **Icon:** Close in dialog heads, row menus (more-vert, opening an 8px compact menu with View, Edit and a Signal Red Delete under a divider), and the 24px remove button in a unit chip (6px radius, page-ground fill and error colour on hover, 2px blue focus ring).

### Record header
*Which system this is, and its two actions.* 48px icon tile (10px radius, Primary Tint, CSE blue icon), then the name as Page Title, followed in one wrapping row by the code chip and the status (8px coloured dot plus 13px Ink label). The name in the other language sits under it in Ink Subtle. Open system and Edit sit at the right; below 600px they wrap to a full-width row and share it equally.

### Code chip
*The system code as data.* Mono 13px, Ink, 1px Hairline border, 6px radius, white fill, 1px 7px padding. In the system list the code is plain mono 13px with no chip.

### Section list
*Where you are in a long record.* 200px, sticky. A 12px 600 Ink Subtle label ("On this page"), then one 38px item per section (8px radius, 12px side padding, Ink Subtle text, 10px icon gap) with an optional count pill (12px, Ink Subtle, page-ground fill, 1px Hairline, 10px radius) at the right. Hover and the current item turn white with Ink text; the current item also takes 600 weight, a 1px inset Hairline ring and `aria-current="location"`. Colours change over 150ms. Admins (and developers, except on Project Center itself) get a second labelled group of setup links (Users, Roles, Menus) with a leading Ink Subtle icon and a trailing chevron, separated by a hairline. Below 960px it becomes the horizontal strip described in Layout.

### Section card
*One part of a record.* White, 1px Hairline, 10px radius, content clipped. The head is at least 60px, 12px 18px padding, hairline below: Section Title, then a Hint on the same baseline, and an optional action pushed right. Padded content uses 16px 18px. Cells inside a card divide with hairlines, never gaps (the overview row of labelled values, people tiles of at least 280px, document groups of at least 320px whose heads sit on the page ground).

### Quiet table
*Data, not decoration.* Used for the system list and deployments, overriding the global `.v-table` styles. Header row on the page ground with Label type in Ink Subtle and a hairline below; rows transparent with a hairline between them, 14px Ink text, 52px tall in a section card and 60px in the system list (whose rows open the record). Empty states centre a Hairline Strong icon over Ink Subtle text.

### Chips
- **Environment chip:** 12px 600, 2px 8px padding, 6px radius, 1px Hairline Strong border, Ink text. PROD takes a 40% CSE blue border, 8% Primary Tint fill and CSE Blue Deep text.
- **Unit chip:** 34px, 8px radius, white with a Hairline Strong border; the level (Branch, Section, Team or Person) in 12px Ink Subtle before the name in Ink, then the remove button for editors. With no units the card says the system is open to everyone.
- **Choice chip** (form type and status): outlined, 8px radius, large, Hairline Strong border and Ink text; the selected one gets a CSE blue border, 8% Primary Tint, CSE Blue Deep text and 600 weight. Status chips lead with their 8px dot.

### Form card
*Adding or editing a system.* At most 760px, white, 1px Hairline, 10px radius. Head 20px 24px: the 48px icon tile, the Form Title, and a subtitle in Ink Subtle with the code chip (mono 12px). Each group is a `fieldset` with a screen-reader `legend` and a visible Section Title; groups divide with hairlines. Inputs are outlined, comfortable density, 8px radius, CSE blue focus; small labels above chip groups are 12px Ink Subtle. Notes sit on the page ground (8px radius, 13px Ink Subtle, leading info icon). The footer sits on the page ground with a hairline above, 14px 24px, buttons right-aligned: Cancel (text), Save (main).

### Dialogs
*A short task over the record.* 8px card, 560px (unit) or 640px (deploy) wide. The head is a Section Title with a close icon button at the right; dividers above and below the content; actions right-aligned, Cancel (text) then Save (main). Single-choice options are an outlined CSE blue `v-btn-toggle`, 8px radius, under a 12px Ink Subtle label.

## Do's and Don'ts

### Do:
- **Do** keep the top bar and side menu solid white (#FFFFFF) with one 1px hairline (#e3e8ed) between regions.
- **Do** mark the current page with a solid CSE blue (#2b6ba0) row and white 600-weight text, plus `aria-current="page"`.
- **Do** show the signed-in user's name (14px, 600, #1f2937) and team beside the 36px avatar from 600px up, and the avatar alone below.
- **Do** give every interactive element in the chrome a 2px CSE blue focus outline.
- **Do** let the layout own page padding (24px desktop, 16px under 600px) and put page content on the page ground (#f5f7f9).
- **Do** use the kept type pair, SF-Pro (Fira Sans Condensed) with Noto Serif Lao, at 14px body and 12px labels.
- **Do** take colours only from `constants/theme.ts` and `assets/css/tokens.css`, keeping shared names equal.
- **Do** give each view exactly one filled CSE blue (#2b6ba0) button for its main action (Edit, Save or Add), and make every other action outlined with a #c9d2da border and #1f2937 text, or a text button.
- **Do** build record content as white section cards with a 1px #e3e8ed border and 10px corners, stacked 16px apart on the page ground.
- **Do** step headings 24px (record page), 20px (form card), 16px (section, form group and dialog titles), all 700.
- **Do** set codes, server:port and versions in `ui-monospace, SFMono-Regular, Menlo, monospace` at 13px.
- **Do** put table header rows on the page ground (#f5f7f9) in 12px 600 #5f6b7a, with hairlines between rows.

### Don't:
- **Don't** put gradients, gold, or a dark fill on the bar, the drawer or a footer in the chrome.
- **Don't** add shadows to fixed chrome; only opening overlays (menus, dialogs) may lift.
- **Don't** spend CSE blue on decoration; it means "here", "main action" or "focus".
- **Don't** use loud or saturated colours anywhere in the frame.
- **Don't** set secondary text in the light grey `--color-text-muted` (rgb(169,169,169), `.text-second`); it fails contrast on white. Use Ink Subtle (#5f6b7a).
- **Don't** show the side menu to GENERAL-role staff; they work from home and the user menu.
- **Don't** hard-code UI text; every label comes from `app/locales/la.json` and `en.json`.
- **Don't** fill a second button blue in the same view; section actions and Open system stay neutral outlined.
- **Don't** use mono for names, labels or headings.
- **Don't** keep the global `.v-table` look (grey #d9d9d9 head, stripes, blue row lines) on new tables; use the quiet table.
- **Don't** use 10px corners on controls, or 8px on record cards: 10px is for record containers and icon tiles, 8px for things you press, 6px for small chips and icon buttons.
