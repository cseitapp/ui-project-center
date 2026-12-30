# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two groups, weighted equally:

- **CSE staff.** They sign in to find and open the company's internal systems (websites, mobile apps, API services) from one place. They also look up who looks after a system: developer or assistant, with email and WhatsApp.
- **Administrators / IT.** They manage the catalogue of systems and the access around it: projects, project groups, each project's menus, roles, role menus, users, passcodes, employees and the organisation structure (branch, section, team, position).

Mostly used on a desktop computer during work. Phones are used sometimes, so every screen must still work well on a small screen.

## Product Purpose

Project Center is CSE's central place for internal systems: one sign-in that lists every system a person can open, and the admin tools that decide which systems, menus and roles exist and who gets them. Success means staff reach the right system fast, and admins can change access without touching the database.

## Operating Context

- Internal company tool used in the office, on desktop browsers. Phones are a secondary case.
- The left menu is built per user from their role (menus come from the API, grouped under main menus `TYPE = "M"`), plus fixed Home and Guideline entries.
- Sign-in uses a JWT. The UI talks to the Project Center API through its own server proxy.

## Capabilities and Constraints

- Nuxt 4 (client-side only) + Vuetify 3, Pinia, vue-i18n, @nuxt/icon (Iconify icon names stored in the database, e.g. `PRO_ICON`, `CSS_ICON`).
- Two languages: Lao (default) and English. All UI text lives in `app/locales/la.json` and `en.json`. Database values (menu names, project names, groups) come in Lao and English fields.
- Pages: home (system launcher), project list / add / details / menu / role / user, manage employee / group / passcode / user, guideline.
- Colors are defined once in `app/constants/theme.ts`, mirrored in `app/assets/css/tokens.css`. A test keeps them in sync.
- Project statuses: D (in development), T (testing), A (active), U (inactive). Project types: W website, A mobile app, S API service.

## Brand Commitments

- Company: CHALEUN SEKONG ENERGY COMPANY LIMITED (CSE). The CSE logo (`app/assets/img/logo/logo_cse.png`) and the name stay.
- Lao and English must both be supported.

## Evidence on Hand

- Logo files in `app/assets/img/logo/`, a default profile picture, and a login background in `app/assets/img/bg/`.
- Real data (systems, groups, managers, menus) comes from the API at run time. There are no screenshots, metrics or testimonials in the repo; do not invent any.

## Product Principles

1. Get staff to their system in as few steps as possible.
2. Admin screens favour clarity and consistency over decoration.
3. One layout serves both staff and admins; what a person sees follows their role.
4. Lao comes first and must read well. English must work equally.
