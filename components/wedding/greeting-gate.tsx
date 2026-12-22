"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

/**
 * Guest personalisation (Slice 5).
 *
 * - Special-invitation guests arrive with a configured greeting from
 *   the server; it is shown as-is.
 * - General guests may enter their name for a personal greeting. The
 *   name is only a greeting: it grants nothing, is kept in this
 *   browser tab's session storage, and is never sent to the server
 *   here. Entering a name is optional — the invitation is fully
 *   visible either way.
 */
export function GreetingGate({
  weddingSlug,
  coupleNames,
  specialDisplayName,
}: {
  weddingSlug: string;
  coupleNames: string;
  specialDisplayName?: string;
}) {
  const [guestName, setGuestName] = useState("");
  const [greetedName, setGreetedName] = useState<string | null>(null);
  const [skipped, setSkipped] = useState(false);

  const savedName = useSyncExternalStore(
    () => () => {},
    () =>
      window.sessionStorage.getItem(`atelier-guest-name:${weddingSlug}`),
    () => null,
  );
  const effectiveGreetedName = greetedName ?? savedName;

  if (specialDisplayName) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-2 rounded-panel border border-stone px-6 py-7 text-center shadow-raised">
        <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
          A special invitation for
        </p>
        <p className="font-display text-headline text-ink">{specialDisplayName}</p>
        <p className="text-base text-ink">
          {coupleNames} would be honoured by your presence.
        </p>
      </div>
    );
  }

  if (effectiveGreetedName) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-2 text-center">
        <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
          Welcome
        </p>
        <p className="font-display text-headline text-ink">{effectiveGreetedName}</p>
        <p className="text-base text-ink">
          {coupleNames} would be honoured by your presence.
        </p>
      </div>
    );
  }

  if (skipped) return null;

  return (
    <form
      className="mx-auto flex w-full max-w-xl flex-col gap-4 rounded-panel border border-stone px-6 py-7 shadow-raised"
      onSubmit={(event) => {
        event.preventDefault();
        const name = guestName.trim();
        if (!name) return;
        window.sessionStorage.setItem(
          `atelier-guest-name:${weddingSlug}`,
          name,
        );
        setGreetedName(name);
      }}
    >
      <div className="flex flex-col gap-1 text-center">
        <p className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
          You are invited
        </p>
        <p className="font-display text-title text-ink">
          May we know your name?
        </p>
        <p className="text-sm text-ink">
          Only for a personal greeting. No account, nothing is sent anywhere.
        </p>
      </div>
      <TextField
        id="guest-greeting-name"
        label="Your name"
        placeholder="e.g. Adaeze Okafor"
        autoComplete="name"
        value={guestName}
        onChange={(event) => setGuestName(event.target.value)}
        maxLength={80}
      />
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button type="submit">Open my invitation</Button>
        <Button type="button" variant="quiet" onClick={() => setSkipped(true)}>
          Skip
        </Button>
      </div>
    </form>
  );
}