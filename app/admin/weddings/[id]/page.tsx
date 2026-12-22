import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WeddingForm } from "@/components/admin/wedding-form";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { requireAdmin } from "@/server/auth/admin-session";
import {
  deleteWeddingAction,
  updateWeddingAction,
} from "@/server/weddings/admin-actions";
import { transitionWeddingAction } from "@/server/weddings/review-actions";
import {
  getWeddingById,
  type WeddingStatus,
} from "@/server/weddings/wedding-store";

const statusLabel: Record<WeddingStatus, string> = {
  draft: "Draft",
  "in-review": "In review",
  approved: "Approved",
  published: "Published",
};

const transitions: { from: WeddingStatus; to: WeddingStatus; label: string }[] = [
  { from: "draft", to: "in-review", label: "Send to couple for review" },
  { from: "in-review", to: "approved", label: "Record couple approval" },
  { from: "in-review", to: "draft", label: "Back to draft for revisions" },
  { from: "approved", to: "published", label: "Publish invitation" },
  { from: "approved", to: "draft", label: "Back to draft for revisions" },
  { from: "published", to: "draft", label: "Unpublish (back to draft)" },
];

export const metadata: Metadata = {
  title: "Edit wedding · Admin · The Invitation Atelier",
  robots: { index: false, follow: false },
};

export default async function EditWeddingPage({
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

  const updateAction = updateWeddingAction.bind(null, id);
  const deleteAction = deleteWeddingAction.bind(null, id);

  return (
    <main id="main-content">
      <Container className="py-12 sm:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
          <div className="flex flex-col gap-2">
            <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              The Invitation Atelier · Admin
            </p>
            <h1 className="font-display text-headline text-ink">
              {wedding.partnerOneName} &amp; {wedding.partnerTwoName}
            </h1>
            <p className="text-base text-ink">
              /wedding/{wedding.slug} ·{" "}
              {statusLabel[wedding.status]} ·{" "}
              <a
                href={`/admin/weddings/${id}/invitations`}
                className="text-wine underline"
              >
                Special invitations
              </a>{" "}
              ·{" "}
              <a
                href={`/admin/weddings/${id}/rsvps`}
                className="text-wine underline"
              >
                RSVPs
              </a>
            </p>
          </div>

          <section className="flex flex-col gap-4 rounded-md border border-stone p-5">
            <h2 className="text-base font-medium text-ink">
              Review and publication
            </h2>
            <p className="text-base text-ink">
              Status: {statusLabel[wedding.status]}
              {wedding.coupleApprovedAt
                ? ` · couple approval recorded ${new Date(wedding.coupleApprovedAt).toLocaleDateString("en-GB")}`
                : ""}
              . Guests see the invitation only when it is published,
              and publishing requires recorded couple approval first.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href={`/admin/weddings/${id}/preview`} variant="secondary">
                Preview invitation
              </Button>
              {transitions
                .filter((transition) => transition.from === wedding.status)
                .map((transition) => (
                  <form
                    key={transition.to}
                    action={transitionWeddingAction.bind(null, id, transition.to)}
                  >
                    <Button type="submit">{transition.label}</Button>
                  </form>
                ))}
            </div>
          </section>

          <WeddingForm
            action={updateAction}
            wedding={wedding}
            submitLabel="Save changes"
          />

          <form action={deleteAction} className="border-t border-stone pt-8">
            <p className="mb-4 text-base text-ink">
              Deleting removes this wedding from Firestore immediately.
              The guest link stops working. This cannot be undone.
            </p>
            <Button type="submit" variant="secondary">
              Delete this wedding
            </Button>
          </form>
        </div>
      </Container>
    </main>
  );
}