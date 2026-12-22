import type { Metadata } from "next";
import { WeddingForm } from "@/components/admin/wedding-form";
import { Container } from "@/components/ui/container";
import { requireAdmin } from "@/server/auth/admin-session";
import { createWeddingAction } from "@/server/weddings/admin-actions";

export const metadata: Metadata = {
  title: "New wedding · Admin · The Invitation Atelier",
  robots: { index: false, follow: false },
};

export default async function NewWeddingPage() {
  await requireAdmin();

  return (
    <main id="main-content">
      <Container className="py-12 sm:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
          <div className="flex flex-col gap-2">
            <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              The Invitation Atelier · Admin
            </p>
            <h1 className="font-display text-headline text-ink">
              New wedding
            </h1>
            <p className="text-base text-ink">
              Enter the couple&apos;s supplied details. Save as draft
              first; publish when the couple has approved the invitation.
            </p>
          </div>
          <WeddingForm action={createWeddingAction} submitLabel="Create wedding" />
        </div>
      </Container>
    </main>
  );
}