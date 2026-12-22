import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/**
 * Shown for unknown, malformed and unpublished slugs alike, so a guest
 * cannot tell whether a draft invitation exists behind a link.
 */
export default function WeddingNotFound() {
  return (
    <main id="main-content">
      <Container className="py-16 sm:py-24">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
          <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
            The Invitation Atelier
          </p>
          <h1 className="font-display text-headline text-ink">
            We could not find this invitation
          </h1>
          <p className="text-lead text-ink">
            The link may be incomplete, or the invitation may not be
            published yet. Please check the link you were sent, or ask the
            couple to share it again.
          </p>
          <Button href="/" variant="secondary">
            Go to the home page
          </Button>
        </div>
      </Container>
    </main>
  );
}