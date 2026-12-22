import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ShareButton } from "@/components/wedding/share-button";
import type { PublicWedding } from "@/server/weddings/public-wedding";

/*
 * Signature invitation sections (Slice 4). Editorial composition that
 * varies by section — centred hero, split story, timeline events,
 * swatch dress code, bordered gift panel, centred closing — instead of
 * repeated generic cards. Optional sections render only when the
 * couple supplied the content.
 */

function SectionEyebrow({ children }: { children: string }) {
  return (
    <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
      {children}
    </p>
  );
}

export function InvitationHero({ wedding }: { wedding: PublicWedding }) {
  const initials = `${wedding.partnerOneName.charAt(0)} & ${wedding.partnerTwoName.charAt(0)}`;

  return (
    <header className="flex flex-col items-center gap-6 text-center">
      {/*
        Photography placeholder: real invitations lead with the couple's
        own photograph, supplied with permission. No stock or AI couple
        imagery is substituted.
      */}
      <div
        aria-label="Placeholder for the couple's photograph"
        role="img"
        className="flex aspect-[4/5] w-full max-w-md flex-col items-center justify-center gap-3 rounded-panel bg-ink px-6 text-porcelain sm:aspect-[3/2]"
      >
        <span aria-hidden="true" className="font-display text-display italic">
          {initials}
        </span>
        <span className="text-eyebrow font-medium tracking-eyebrow uppercase">
          [Placeholder: couple photograph]
        </span>
      </div>

      <SectionEyebrow>Together with their families</SectionEyebrow>
      <h1 className="font-display text-[clamp(2.75rem,12vw,5rem)] leading-[1.02] text-ink">
        {wedding.partnerOneName}
        <span className="mx-3 italic text-wine">&amp;</span>
        {wedding.partnerTwoName}
      </h1>
      <p className="font-display text-title text-ink italic">
        request the honour of your presence
      </p>
      <p className="text-lead text-ink">
        {wedding.dateLabel} · {wedding.locationLabel}
      </p>
      <p className="max-w-xl text-lead text-ink">{wedding.invitationMessage}</p>
    </header>
  );
}

export function StorySection({ wedding }: { wedding: PublicWedding }) {
  if (!wedding.story) return null;

  return (
    <section aria-labelledby="story-heading" className="grid gap-6 sm:grid-cols-[1fr_2fr] sm:gap-10">
      <div className="flex flex-col gap-2">
        <SectionEyebrow>Our story</SectionEyebrow>
        <h2 id="story-heading" className="font-display text-headline text-ink">
          {wedding.story.heading}
        </h2>
      </div>
      <div className="flex flex-col gap-4">
        {wedding.story.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-lead text-ink">
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  );
}

export function EventsSection({ wedding }: { wedding: PublicWedding }) {
  if (wedding.events.length === 0) return null;

  return (
    <section aria-labelledby="events-heading" className="flex flex-col gap-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <SectionEyebrow>Celebration details</SectionEyebrow>
        <h2 id="events-heading" className="font-display text-headline text-ink">
          When &amp; where
        </h2>
      </div>
      <ol className="flex flex-col">
        {wedding.events.map((event) => (
          <li
            key={event.id}
            className="grid gap-3 border-t border-stone py-7 last:border-b sm:grid-cols-[1fr_2fr] sm:gap-10"
          >
            <div className="flex flex-col gap-1">
              <p className="font-display text-title text-ink">{event.dateLabel}</p>
              <p className="text-base text-ink">{event.timeLabel}</p>
            </div>
            <div className="flex flex-col items-start gap-2">
              <h3 className="font-display text-title text-wine">{event.title}</h3>
              <p className="text-lead text-ink">{event.venueName}</p>
              <p className="text-base text-ink">{event.address}</p>
              {event.directionsUrl ? (
                <Button href={event.directionsUrl} variant="quiet">
                  Get directions
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function DressCodeSection({ wedding }: { wedding: PublicWedding }) {
  if (!wedding.dressCode) return null;

  return (
    <section
      aria-labelledby="dress-code-heading"
      className="grid gap-6 sm:grid-cols-[1fr_2fr] sm:gap-10"
    >
      <div className="flex flex-col gap-2">
        <SectionEyebrow>Dress code</SectionEyebrow>
        <h2 id="dress-code-heading" className="font-display text-headline text-ink">
          {wedding.dressCode.title}
        </h2>
      </div>
      <div className="flex flex-col gap-5">
        <p className="text-lead text-ink">{wedding.dressCode.description}</p>
        <ul className="flex flex-wrap gap-5">
          {wedding.dressCode.colours.map((colour) => (
            <li key={colour.name} className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="h-12 w-12 rounded-full border border-stone"
                style={{ backgroundColor: colour.hex }}
              />
              <span className="text-sm text-ink">{colour.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function GiftSection({ wedding }: { wedding: PublicWedding }) {
  if (!wedding.gift) return null;

  return (
    <section aria-labelledby="gift-heading" className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <SectionEyebrow>Gifts</SectionEyebrow>
        <h2 id="gift-heading" className="font-display text-headline text-ink">
          With gratitude
        </h2>
      </div>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-5 rounded-panel border border-stone px-6 py-7 text-center shadow-raised">
        <p className="text-lead text-ink">{wedding.gift.message}</p>
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              Bank
            </dt>
            <dd className="text-base text-ink">{wedding.gift.bankName}</dd>
          </div>
          <div>
            <dt className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              Account name
            </dt>
            <dd className="text-base text-ink">{wedding.gift.accountName}</dd>
          </div>
          <div>
            <dt className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
              Account number
            </dt>
            <dd className="font-mono text-base text-ink">
              {wedding.gift.accountNumber}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export function ClosingSection({ wedding }: { wedding: PublicWedding }) {
  const coupleNames = `${wedding.partnerOneName} & ${wedding.partnerTwoName}`;

  return (
    <section aria-labelledby="closing-heading" className="flex flex-col items-center gap-6 text-center">
      <Separator label="With love" />
      <h2 id="closing-heading" className="sr-only">
        Closing message
      </h2>
      <p className="max-w-xl font-display text-title text-ink italic">
        {wedding.closingMessage}
      </p>
      {wedding.contactLabel ? (
        <p className="text-base text-ink">
          Questions? {wedding.contactLabel}
        </p>
      ) : null}
      <ShareButton coupleNames={coupleNames} />
      <p className="text-sm text-ink">
        Demo invitation with placeholder content. Personalised greetings
        arrive in Slice 5; RSVP in Slice 6.
      </p>
    </section>
  );
}