"use client";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/**
 * Error state for the invitation route. The guest gets a gracious
 * message and a retry; technical detail stays in server logs.
 */
export default function WeddingError({ reset }: { reset: () => void }) {
  return (
    <main id="main-content">
      <Container className="py-16 sm:py-24">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
          <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
            The Invitation Atelier
          </p>
          <h1 className="font-display text-headline text-ink">
            Something went wrong opening this invitation
          </h1>
          <p className="text-lead text-ink">
            Please try again in a moment. If it keeps happening, ask the
            couple to share the link again.
          </p>
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        </div>
      </Container>
    </main>
  );
}