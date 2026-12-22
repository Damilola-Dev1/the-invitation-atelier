import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Separator } from "@/components/ui/separator";
import { GreetingGate } from "@/components/wedding/greeting-gate";
import {
  ClosingSection,
  DressCodeSection,
  EventsSection,
  GiftSection,
  InvitationHero,
  StorySection,
} from "@/components/wedding/invitation-sections";
import { RsvpForm } from "@/components/wedding/rsvp-form";
import { getPublicWeddingBySlug } from "@/server/weddings/public-wedding";
import { resolveSpecialInvitation } from "@/server/weddings/special-invitations";

/*
 * Public invitation page. Resolves a published wedding by slug on the
 * server, resolves any special-invitation token server-side, and
 * renders the signature sections plus RSVP. Optional sections are
 * omitted when the couple supplied no content.
 *
 * Deliberately no loading.tsx in this segment: a loading boundary
 * streams a 200 shell before notFound() can set the status, so unknown
 * and unpublished slugs would wrongly return HTTP 200 (verified).
 * The server lookup is fast; correct 404s matter more.
 */

type WeddingPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ invite?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: WeddingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await getPublicWeddingBySlug(slug);

  if (!wedding) {
    return { title: "Invitation not found · The Invitation Atelier" };
  }

  const couple = `${wedding.partnerOneName} & ${wedding.partnerTwoName}`;
  return {
    title: `${couple} · Wedding Invitation`,
    description: `You are invited to celebrate with ${couple}. View the details and respond.`,
    openGraph: {
      title: `${couple} · Wedding Invitation`,
      description: `You are invited to celebrate with ${couple}.`,
      type: "website",
      // Per-wedding preview image arrives with real couple photography.
    },
  };
}

export default async function WeddingPage({
  params,
  searchParams,
}: WeddingPageProps) {
  const { slug } = await params;
  const { invite } = await searchParams;
  const inviteToken = typeof invite === "string" ? invite : undefined;

  const wedding = await getPublicWeddingBySlug(slug);
  if (!wedding) {
    notFound();
  }

  const special = await resolveSpecialInvitation(wedding.slug, inviteToken);
  const coupleNames = `${wedding.partnerOneName} & ${wedding.partnerTwoName}`;
  const allowedEventIds =
    special?.allowedEventIds ?? wedding.events.map((event) => event.id);
  const attendeeLimit = special?.attendeeLimit ?? 2;

  return (
    <main id="main-content">
      <Container className="py-12 sm:py-16">
        <GreetingGate
          weddingSlug={wedding.slug}
          coupleNames={coupleNames}
          specialDisplayName={special?.displayName}
        />

        <div className="mt-14 sm:mt-20">
          <InvitationHero wedding={wedding} />
        </div>

        <div className="mt-16 flex flex-col gap-16 sm:mt-24 sm:gap-24">
          <StorySection wedding={wedding} />
          <EventsSection wedding={wedding} />
          <DressCodeSection wedding={wedding} />
          <GiftSection wedding={wedding} />

          <section
            aria-labelledby="rsvp-heading"
            className="flex flex-col gap-8"
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
                Respond
              </p>
              <h2
                id="rsvp-heading"
                className="font-display text-headline text-ink"
              >
                Will you join us?
              </h2>
              <p className="max-w-xl text-lead text-ink">
                Please respond so the couple can plan for you.
              </p>
            </div>
            <RsvpForm
              weddingSlug={wedding.slug}
              inviteToken={special ? inviteToken : undefined}
              events={wedding.events}
              allowedEventIds={allowedEventIds}
              attendeeLimit={attendeeLimit}
              defaultGuestName={special?.displayName}
            />
          </section>

          <ClosingSection wedding={wedding} />
        </div>

        <footer className="mt-16 sm:mt-24">
          <Separator />
          <p className="mt-6 text-center text-sm text-ink">
            Prepared by The Invitation Atelier
          </p>
        </footer>
      </Container>
    </main>
  );
}