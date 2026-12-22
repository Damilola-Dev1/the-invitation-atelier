import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SpecialInvitationForm } from "@/components/admin/special-invitation-form";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Separator } from "@/components/ui/separator";
import { requireAdmin } from "@/server/auth/admin-session";
import {
  createSpecialInvitationAction,
  revokeSpecialInvitationAction,
} from "@/server/weddings/special-invitation-actions";
import { listSpecialInvitations } from "@/server/weddings/special-invitations";
import { getWeddingById } from "@/server/weddings/wedding-store";

export const metadata: Metadata = {
  title: "Special invitations · Admin · The Invitation Atelier",
  robots: { index: false, follow: false },
};

/**
 * Special invitations for one wedding (Slice 9): create personal
 * guest links, see who has one, revoke when needed. Raw tokens are
 * never listed — only the hash exists in Firestore.
 */
export default async function SpecialInvitationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const wedding = await getWeddingById(id);
  if (!wedding) {
    notFound();
  }

  const invitations = await listSpecialInvitations(id);
  const createAction = createSpecialInvitationAction.bind(null, id);
  const eventTitle = (eventId: string) =>
    wedding.events.find((event) => event.id === eventId)?.title ?? eventId;

  return (
    <main id="main-content">
      <Container className="py-12 sm:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
          <div className="flex flex-col gap-2">
            <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              The Invitation Atelier · Admin
            </p>
            <h1 className="font-display text-headline text-ink">
              Special invitations
            </h1>
            <p className="text-base text-ink">
              {wedding.partnerOneName} &amp; {wedding.partnerTwoName} ·{" "}
              /wedding/{wedding.slug} ·{" "}
              <Link href={`/admin/weddings/${id}`} className="text-wine underline">
                Edit wedding
              </Link>
            </p>
          </div>

          <SpecialInvitationForm action={createAction} events={wedding.events} />

          <div className="flex flex-col gap-6">
            <Separator label="Guests with personal links" />
            {invitations.length === 0 ? (
              <p className="text-base text-ink">
                None yet. Create the first personal link above.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-stone border-y border-stone">
                {invitations.map((invitation) => (
                  <li
                    key={invitation.invitationId}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <div className="flex flex-col gap-1">
                      <p className="font-display text-2xl text-ink">
                        {invitation.displayName}
                      </p>
                      <p className="text-base text-ink">
                        {invitation.status === "active" ? "Active" : "Revoked"}{" "}
                        · up to {invitation.attendeeLimit}{" "}
                        {invitation.attendeeLimit === 1 ? "attendee" : "attendees"}{" "}
                        ·{" "}
                        {invitation.allowedEventIds.map(eventTitle).join(", ")}
                      </p>
                    </div>
                    {invitation.status === "active" ? (
                      <form
                        action={revokeSpecialInvitationAction.bind(
                          null,
                          id,
                          invitation.invitationId,
                        )}
                      >
                        <Button type="submit" variant="secondary">
                          Revoke
                        </Button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}