import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Separator } from "@/components/ui/separator";
import {
  ClosingSection,
  DressCodeSection,
  EventsSection,
  GiftSection,
  InvitationHero,
  StorySection,
} from "@/components/wedding/invitation-sections";
import { requireAdmin } from "@/server/auth/admin-session";
import { getWeddingById } from "@/server/weddings/wedding-store";

export const metadata: Metadata = {
  title: "Preview Â· Admin Â· The Invitation Atelier",
  robots: { index: false, follow: false },
};

/**
 * Administrator preview (Slice 10): the invitation exactly as guests
 * will see it, whatever its status. Admin-only â€” a draft preview is
 * never reachable from the public link. RSVP is omitted here; guests
 * respond on the published page.
 */
export default async function WeddingPreviewPage({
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

  return (
    <main id="main-content">
      <div className="border-b border-stone bg-ink px-4 py-3 text-center text-base text-porcelain">
        Preview â€” status: {wedding.status}. Guests cannot see this page
        {wedding.status === "published"
          ? " here; the public link is live."
          : " until the wedding is approved and published."}{" "}
        <Link href={`/admin/weddings/${id}`} className="underline">
          Back to editing
        </Link>
      </div>
      <Container className="py-12 sm:py-16">
        <InvitationHero wedding={wedding} />
        <div className="mt-16 flex flex-col gap-16 sm:mt-24 sm:gap-24">
          <StorySection wedding={wedding} />
          <EventsSection wedding={wedding} />
          <DressCodeSection wedding={wedding} />
          <GiftSection wedding={wedding} />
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