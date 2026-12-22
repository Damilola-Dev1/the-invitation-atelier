# The Invitation Atelier — Launch Checklist (Slice 12)

The 13-slice build is complete in code. Launching for real couples
needs the decisions and steps below — none of them are code slices,
and each needs Damilola's approval before it happens.

## Before any real couple

- [ ] Paste `firestore.rules` into Firebase Console → Firestore →
      Rules → Publish (deny-all client access; server uses Admin SDK).
- [ ] Decide: remove the demo invitation (`ada-and-david`) and demo
      special-invitation tokens, or keep them as a sales demo.
- [ ] Decide: real gift bank account numbers on the public page, or
      share them only with special-invitation guests / on request.
- [ ] Decide: warm grey `#77716A` contrast (4.43:1, misses WCAG AA
      for small text) — darken the token or keep restricted use.
- [ ] Replace the specimen home page (`app/page.tsx`) with the real
      public home page: offer, price, how it works, contact.
- [ ] Photo uploads: Firebase Storage needs the Blaze plan (billing
      card). Decide costs first; until then the hero placeholder stays.
- [ ] Retention (DM-05): how long wedding/RSVP data is kept after the
      wedding, and how couples request deletion.
- [ ] Delete the downloaded service-account JSON from Downloads if
      still there. Rotate it if it was ever shared.

## Deployment (Vercel)

- [ ] Create the Vercel project from this code (GitHub repo is the
      cleanest path; it also ends the paste-script workflow).
- [ ] Set every variable from `.env.example` in Vercel → Settings →
      Environment Variables (Production). Server secrets must never
      be prefixed `NEXT_PUBLIC_`.
- [ ] Add the production domain to Firebase Auth → Settings →
      Authorized domains, or admin sign-in will fail there.
- [ ] Consider a separate staging Firebase project before real data.
- [ ] Custom domain + HTTPS (Vercel handles certificates).
- [ ] Smoke test on production: sign in, create wedding, preview,
      approve, publish, special link, RSVP, CSV export, unpublish.

## Manual checks (each release)

- Widths 360 / 390 / 430 / 768 / 1024 / 1440: no horizontal scroll,
  RSVP controls reachable, text not clipped.
- Keyboard only: skip link, visible focus, all forms completable.
- Wrong/revoked special token → general invitation, no error shown.
- Draft/in-review/approved wedding guest link → 404.
- Signed-out `/admin` → login; non-admin account → refused.

## Known limitations, stated plainly

- Special-invitation tokens travel in the URL (`?invite=...`).
  Referrer-Policy now prevents leakage to other sites, but anyone
  holding the link can open it — that is the design (a greeting and
  RSVP scope, not identity proof).
- RSVP rate limiting is per server instance (in-memory). Fine at
  launch scale; revisit with App Check if abuse appears.
- One Firebase project serves development and production until a
  staging project is created.