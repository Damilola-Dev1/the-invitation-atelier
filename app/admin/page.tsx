import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/admin/login-form";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { requireAdmin } from "@/server/auth/admin-session";
import { listWeddings } from "@/server/weddings/wedding-store";

export const metadata: Metadata = {
  title: "Admin · The Invitation Atelier",
  robots: { index: false, follow: false },
};

/**
 * Administrator home (Slice 8): the wedding list, from Firestore.
 * requireAdmin re-verifies the session and allowlist on the server.
 */
export default async function AdminPage() {
  const session = await requireAdmin();

  let weddings: Awaited<ReturnType<typeof listWeddings>> = [];
  let loadError = "";
  try {
    weddings = await listWeddings();
  } catch {
    loadError =
      "Weddings could not be loaded from Firestore. Check the FIREBASE_ADMIN_* values in .env.local and restart the dev server.";
  }

  return (
    <main id="main-content">
      <Container className="py-12 sm:py-16">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              The Invitation Atelier · Admin
            </p>
            <h1 className="font-display text-headline text-ink">Weddings</h1>
            <p className="text-base text-ink">Signed in as {session.email}.</p>
          </div>
          <div className="flex gap-3">
            <Button href="/admin/weddings/new">New wedding</Button>
            <SignOutButton />
          </div>
        </header>

        {loadError ? (
          <p role="alert" className="mt-12 text-base font-medium text-wine">
            {loadError}
          </p>
        ) : weddings.length === 0 ? (
          <p className="mt-12 max-w-xl text-lead text-ink">
            No weddings yet. Create the first one and it will appear here;
            guests can open it once you publish it.
          </p>
        ) : (
          <ul className="mt-12 flex flex-col divide-y divide-stone border-y border-stone">
            {weddings.map((wedding) => (
              <li
                key={wedding.id}
                className="flex flex-wrap items-center justify-between gap-4 py-5"
              >
                <div className="flex flex-col gap-1">
                  <p className="font-display text-2xl text-ink">
                    {wedding.partnerOneName} &amp; {wedding.partnerTwoName}
                  </p>
                  <p className="text-base text-ink">
                    /wedding/{wedding.slug} ·{" "}
                    {{
                      draft: "Draft",
                      "in-review": "In review",
                      approved: "Approved",
                      published: "Published",
                    }[wedding.status]}
                    {wedding.dateLabel ? ` · ${wedding.dateLabel}` : ""}
                  </p>
                </div>
                <div className="flex gap-3">
                  {wedding.status === "published" ? (
                    <Button href={`/wedding/${wedding.slug}`} variant="quiet">
                      View invitation
                    </Button>
                  ) : null}
                  <Button
                    href={`/admin/weddings/${wedding.id}`}
                    variant="secondary"
                  >
                    Edit
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-12 text-base text-ink">
          Demo invitation still available at{" "}
          <Link href="/wedding/ada-and-david" className="text-wine underline">
            /wedding/ada-and-david
          </Link>{" "}
          until a real wedding replaces it.
        </p>
      </Container>
    </main>
  );
}