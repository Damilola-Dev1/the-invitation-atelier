import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Separator } from "@/components/ui/separator";
import { requireAdmin } from "@/server/auth/admin-session";
import { listRsvpsForWedding } from "@/server/rsvp/rsvp-store";
import { getWeddingById } from "@/server/weddings/wedding-store";

export const metadata: Metadata = {
  title: "RSVPs · Admin · The Invitation Atelier",
  robots: { index: false, follow: false },
};

/**
 * RSVP administration (Slice 11): responses for one wedding, with
 * attending totals per event and a CSV export for the couple.
 */
export default async function RsvpsPage({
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

  const rsvps = await listRsvpsForWedding(id, wedding.slug);
  const attending = rsvps.filter((rsvp) => rsvp.attending);
  const totalGuests = attending.reduce(
    (sum, rsvp) => sum + rsvp.attendeeCount,
    0,
  );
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
            <h1 className="font-display text-headline text-ink">RSVPs</h1>
            <p className="text-base text-ink">
              {wedding.partnerOneName} &amp; {wedding.partnerTwoName} ·{" "}
              <Link href={`/admin/weddings/${id}`} className="text-wine underline">
                Edit wedding
              </Link>
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-md border border-stone p-5">
            <p className="text-base text-ink">
              {rsvps.length} {rsvps.length === 1 ? "response" : "responses"} ·{" "}
              {totalGuests} attending {totalGuests === 1 ? "guest" : "guests"} ·{" "}
              {rsvps.length - attending.length} declined
            </p>
            {wedding.events.map((event) => {
              const count = attending
                .filter((rsvp) => rsvp.eventIds.includes(event.id))
                .reduce((sum, rsvp) => sum + rsvp.attendeeCount, 0);
              return (
                <p key={event.id} className="text-base text-ink">
                  {event.title}: {count} {count === 1 ? "guest" : "guests"}
                </p>
              );
            })}
            <div>
              <Button href={`/admin/weddings/${id}/rsvps/export`} variant="secondary">
                Download CSV
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <Separator label="Responses" />
            {rsvps.length === 0 ? (
              <p className="text-base text-ink">
                No responses yet. They appear here as guests reply.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-stone border-y border-stone">
                {rsvps.map((rsvp) => (
                  <li key={rsvp.id} className="flex flex-col gap-1 py-5">
                    <p className="font-display text-2xl text-ink">
                      {rsvp.guestName}
                    </p>
                    <p className="text-base text-ink">
                      {rsvp.attending
                        ? `Attending · ${rsvp.attendeeCount} ${rsvp.attendeeCount === 1 ? "guest" : "guests"} · ${rsvp.eventIds.map(eventTitle).join(", ")}`
                        : "Declined"}
                      {rsvp.phone ? ` · ${rsvp.phone}` : ""}
                      {rsvp.invitationId ? " · special invitation" : ""}
                    </p>
                    <p className="text-sm text-ink">
                      {new Date(rsvp.submittedAt).toLocaleString("en-GB")}
                    </p>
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