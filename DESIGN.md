---
name: Project Center
description: CSE's one sign-in for every internal system, and the admin tools that decide who gets which.
colors:
  cse-blue: "#2b6ba0"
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
rounded:
  lg: "8px"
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

## Colors

A cool, near-monochrome palette of white and blue-greys with a single working blue.

### Primary
- **CSE Blue** (#2b6ba0): The filled active menu item, primary buttons, the selected segment of the language switch, and every focus ring. White text on it passes AA (about 5.6:1).

### Neutral
- **Surface White** (#FFFFFF): Top bar, side menu, user menu card.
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

## Typography

**Body Font:** SF-Pro, an in-app alias that loads Fira Sans Condensed, for Latin text.
**Lao Font:** Noto Serif Lao (`NotoSerifLao-VF`), the looped formal Lao face, as the fallback that renders all Lao script.

The condensed Latin sans keeps long English menu labels compact; the looped Lao serif carries the formal register staff expect. Both share one family stack (`--font-family`), so a mixed Lao/English line stays on a single baseline.

### Hierarchy
- **Body** (400, 14px, line-height 1.4): Menu labels, user-menu actions, default app text (`--font-size-root`).
- **Body Strong** (600, 14px): The active menu label, and the user's name in the top bar and the user menu.
- **Caption** (400, 12px, Ink Subtle): The user's team, in the top-bar button and the user-menu card.
- **Label** (600, 12px, no tracking, no uppercase): Menu group headings and the ລາວ/EN switch (`--font-size-small`).

## Layout

- **Shell:** Vuetify `v-layout` with a 64px app bar, a 256px navigation drawer for admins, and `v-main` on the page ground.
- **Page frame:** The layout owns page padding: 24px on desktop, 16px below 600px. A page's top-level `v-container` loses its own padding so the frame's padding is the only gutter.
- **Side menu:** 12px inner padding, 40px rows with 2px between them, group headings padded 20px above and 6px below.
- **Breakpoint:** 600px (Vuetify `sm`). Below it the drawer slides over the page and starts closed, the user button shows only the avatar, the logo drops to 28px (36px above), and the language switch moves into the user menu.
- **Rhythm:** Values sit on a 4px-based scale (2, 4, 12, 16, 24px) inside the 8px grid of Vuetify's spacing helpers.

## Elevation & Depth

The fixed chrome is flat. The top bar and side menu are `flat` and use a 1px hairline (`--color-line`) for separation. Depth comes from the tonal step between white chrome and the grey page ground.

**Shadow Vocabulary:**
- Floating overlays only: the user menu card keeps Vuetify's default menu elevation, so a temporary layer reads as lifted above the frame.

**The Hairline Not Shadow Rule.** Anything that stays on screen (bar, drawer) is divided by a 1px line, never by a shadow. Only things that open and close may cast one.

## Shapes

Gently rounded corners (8px, Vuetify `rounded="lg"`) on menu rows, the language switch and the user-menu card; avatars are circles. Focus outlines are 2px CSE blue with a 2px offset on menu rows and a 4px offset (4px radius) around the logo. Borders are 1px.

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

## Do's and Don'ts

### Do:
- **Do** keep the top bar and side menu solid white (#FFFFFF) with one 1px hairline (#e3e8ed) between regions.
- **Do** mark the current page with a solid CSE blue (#2b6ba0) row and white 600-weight text, plus `aria-current="page"`.
- **Do** show the signed-in user's name (14px, 600, #1f2937) and team beside the 36px avatar from 600px up, and the avatar alone below.
- **Do** give every interactive element in the chrome a 2px CSE blue focus outline.
- **Do** let the layout own page padding (24px desktop, 16px under 600px) and put page content on the page ground (#f5f7f9).
- **Do** use the kept type pair, SF-Pro (Fira Sans Condensed) with Noto Serif Lao, at 14px body and 12px labels.
- **Do** take colours only from `constants/theme.ts` and `assets/css/tokens.css`, keeping shared names equal.

### Don't:
- **Don't** put gradients, gold, or a dark fill on the bar, the drawer or a footer in the chrome.
- **Don't** add shadows to fixed chrome; only opening overlays (menus, dialogs) may lift.
- **Don't** spend CSE blue on decoration; it means "here", "main action" or "focus".
- **Don't** use loud or saturated colours anywhere in the frame.
- **Don't** set secondary text in the light grey `--color-text-muted` (rgb(169,169,169), `.text-second`); it fails contrast on white. Use Ink Subtle (#5f6b7a).
- **Don't** show the side menu to GENERAL-role staff; they work from home and the user menu.
- **Don't** hard-code UI text; every label comes from `app/locales/la.json` and `en.json`.
