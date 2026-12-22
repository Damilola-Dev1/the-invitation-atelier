# The Invitation Atelier

A managed digital wedding invitation platform built for Nigerian
weddings, where invitations travel by WhatsApp and the guest list is
the hard part: who is invited to the traditional wedding, who to the
white wedding, and how many people each guest may bring.

An administrator creates and manages each couple's invitation site.
Couples review a private preview and approve before anything goes
public. Guests open one shared link, see a personalised greeting,
view the celebration details and RSVP — no account, no app install.
Special guests receive personal links that carry their own greeting,
event access and attendee limit.

There is deliberately no couple self-service builder: the product is
a managed service with one signature editorial design, not a template
marketplace.

## What it does

- **Public invitation** at `/wedding/[slug]` — story, traditional and
  white wedding events, dress-code colours, gift details, closing and
  share; optional sections disappear when a couple supplies nothing.
- **Guest personalisation** — general guests may enter their name for
  a greeting (kept only in their browser tab); special guests arrive
  via a personal token link with a configured greeting.
- **RSVP with real rules** — every rule is re-checked on the server:
  events must belong to the wedding and to that guest's invitation,
  attendee counts cannot exceed the invitation's limit, one response
  per special invitation, duplicate and rate-limit protection.
- **Administrator console** — wedding CRUD with slug uniqueness,
  special-invitation management, RSVP list with per-event attending
  totals and CSV export.
- **Review and publication workflow** — draft → in review → approved
  → published, enforced server-side. A wedding cannot be published
  before couple approval is recorded, and unpublished weddings return
  a real 404 so guests cannot tell a draft exists.

## Architecture and security decisions

- **Next.js App Router + TypeScript strict + Tailwind CSS v4**,
  Firebase Auth and Firestore, deployed on Vercel.
- **The browser never touches the database.** All data access goes
  through server code using the Firebase Admin SDK; Firestore rules
  deny all direct client access. Because the Admin SDK bypasses
  security rules, every admin page and action re-verifies the
  session server-side, and every operation is scoped to one wedding
  (the tenant boundary).
- **Admin authentication** — Firebase Auth sign-in in the browser
  (the password never reaches our server), then the ID token is
  verified server-side against an email allowlist before an
  httpOnly session cookie is issued.
- **Invitation tokens are secrets** — generated with a
  cryptographically secure source, shown to the administrator exactly
  once, and stored only as a SHA-256 hash. A lost link is revoked
  and reissued; it cannot be recovered. A token sets a greeting and
  an RSVP scope — it is not identity proof and grants nothing else.
  Wrong, revoked or cross-wedding tokens quietly fall back to the
  general invitation, revealing nothing.
- **Public data boundary** — the public page receives only explicitly
  published, guest-facing fields. Internal notes, status and token
  hashes never reach the guest's browser.
- **Hardening** — security headers on every response, including a
  Referrer-Policy that stops invitation tokens leaking to other
  sites; reserved slugs; admin routes excluded from search indexes;
  no `any` in the codebase.

## Design

One signature design in an editorial wedding-stationery direction:
porcelain, ink, muted wine and stone; Instrument Serif for display,
DM Sans for interface text. Mobile-first, semantic HTML, visible
focus states, reduced-motion support, and contrast checked against
WCAG AA (one token, warm grey, is documented as restricted to large
text because it measures 4.43:1 — see `docs/DESIGN_FOUNDATIONS.md`).

## Run locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill in your own Firebase
project values. Then open http://localhost:3000 — a demo invitation
is available at `/wedding/ada-and-david`.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Status and known limitations

Built in 13 slices from a written blueprint (foundation → design →
public invitation → personalisation → RSVP → auth → wedding
management → special invitations → review workflow → RSVP admin →
hardening), each verified before the next began. See
`docs/LAUNCH_CHECKLIST.md` for the full list; the honest highlights:

- Couple photo uploads are not wired up yet (Firebase Storage
  requires a billing plan); the hero uses a placeholder panel.
- The public home page is still the design specimen page.
- Demo invitation data remains in code as a development fallback.
- RSVP rate limiting is per server instance — adequate at launch
  scale, to be revisited with App Check if abuse appears.