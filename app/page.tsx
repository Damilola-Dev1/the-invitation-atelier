import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Separator } from "@/components/ui/separator";
import { TextField } from "@/components/ui/text-field";

/*
 * Slice 2 specimen page: design foundations only.
 * This is not the public home page and not an invitation — it exists so
 * the approved palette, typography and primitives can be judged on a
 * real phone before Slice 3 builds the public invitation route.
 */

const palette = [
  {
    name: "Porcelain",
    token: "porcelain",
    hex: "#F7F5F0",
    use: "Page background",
    swatchClass: "bg-porcelain",
  },
  {
    name: "Ink",
    token: "ink",
    hex: "#20201E",
    use: "Main text — 14.98:1 on porcelain",
    swatchClass: "bg-ink",
  },
  {
    name: "Muted wine",
    token: "wine",
    hex: "#702F40",
    use: "Accent and key actions — 8.88:1 on porcelain",
    swatchClass: "bg-wine",
  },
  {
    name: "Stone",
    token: "stone",
    hex: "#D9D3C9",
    use: "Borders and dividers, never text",
    swatchClass: "bg-stone",
  },
  {
    name: "Warm grey",
    token: "warm-grey",
    hex: "#77716A",
    use: "Large text only — 4.43:1 misses AA for small text",
    swatchClass: "bg-warm-grey",
  },
] as const;

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
        {eyebrow}
      </p>
      <h2 className="font-display text-title text-ink">{title}</h2>
    </div>
  );
}

export default function HomePage() {
  return (
    <main id="main-content">
      <Container className="py-10 sm:py-14">
        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-2xl text-ink">The Invitation Atelier</p>
          <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
            Slice 2 · Design foundations
          </p>
        </header>

        <div className="mt-14 flex flex-col gap-5 sm:mt-20">
          <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
            A managed invitation service
          </p>
          <h1 className="font-display text-[clamp(2.75rem,11vw,5.5rem)] leading-[1.02] text-ink">
            The Invitation
            <br />
            <span className="italic">Atelier</span>
          </h1>
          <p className="max-w-xl text-lead text-ink">
            Personalised digital wedding invitations, prepared for each couple
            and shared with guests by one link.
          </p>
          <p className="max-w-xl text-base text-ink">
            [PLACEHOLDER: public home page content. This page is a specimen
            of the approved palette, typography and primitives — the
            invitation itself is built from Slice 3.]
          </p>
        </div>

        <div className="mt-16 sm:mt-24">
          <Separator label="Palette" />
          <ul className="mt-8 flex flex-col">
            {palette.map((colour) => (
              <li
                key={colour.token}
                className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-stone py-4 first:border-t"
              >
                <span
                  aria-hidden="true"
                  className={`h-10 w-10 shrink-0 rounded-field border border-stone ${colour.swatchClass}`}
                />
                <span className="min-w-32 font-display text-xl text-ink">
                  {colour.name}
                </span>
                <span className="font-mono text-sm text-ink">{colour.hex}</span>
                <span className="w-full text-sm text-ink sm:w-auto sm:flex-1 sm:text-right">
                  {colour.use}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 flex flex-col gap-8 sm:mt-24">
          <SectionHeading eyebrow="Typography" title="Instrument Serif, with DM Sans" />
          <div className="flex flex-col gap-6">
            <p className="font-display text-headline text-ink">
              Together with their families
            </p>
            <p className="font-display text-title text-ink italic">
              request the honour of your presence
            </p>
            <p className="max-w-xl text-lead text-ink">
              Lead text in DM Sans carries the invitation message — warm,
              clear and gracious, at a size guests can read comfortably on a
              phone.
            </p>
            <p className="max-w-xl text-base text-ink">
              Body text holds the practical details: ceremony times, venue
              directions, dress code and how to respond. Nothing essential
              depends on animation, and every control can be reached by
              keyboard with a visible focus outline.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-8 sm:mt-24">
          <SectionHeading eyebrow="Primitives" title="Buttons, links and fields" />
          <div className="flex flex-wrap items-center gap-4">
            <Button type="button">Respond to the invitation</Button>
            <Button type="button" variant="secondary">
              View directions
            </Button>
            <Button href="#main-content" variant="quiet">
              A quiet link
            </Button>
          </div>
          <div className="grid max-w-xl gap-6">
            <TextField
              id="specimen-guest-name"
              label="Your name"
              hint="So the couple can greet you personally. This does not create an account."
              placeholder="e.g. Adaeze Okafor"
              autoComplete="name"
            />
            <TextField
              id="specimen-guest-count"
              label="Number of guests"
              error="Please enter a number of guests within your invitation."
              inputMode="numeric"
              defaultValue="12"
            />
          </div>
          <p className="max-w-xl text-sm text-ink">
            The field above shows the error state on purpose. Real validation
            arrives with the RSVP slice; these examples submit nothing.
          </p>
        </div>

        <footer className="mt-16 sm:mt-24">
          <Separator />
          <p className="mt-6 text-sm text-ink">
            The Invitation Atelier — design foundations specimen. Next: Slice
            3, the public invitation route.
          </p>
        </footer>
      </Container>
    </main>
  );
}