import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/** Branded 404 for unknown routes (Slice 12). */
export default function NotFound() {
  return (
    <main id="main-content">
      <Container className="py-20 sm:py-28">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
          <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
            The Invitation Atelier
          </p>
          <h1 className="font-display text-headline text-ink">
            This page could not be found
          </h1>
          <p className="text-lead text-ink">
            The link may have been mistyped, or the invitation is no
            longer available. Please check the link you were sent.
          </p>
          <Button href="/" variant="secondary">
            Return home
          </Button>
        </div>
      </Container>
    </main>
  );
}