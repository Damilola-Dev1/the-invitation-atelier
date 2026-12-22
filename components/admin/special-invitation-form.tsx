"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import type { SpecialInvitationFormState } from "@/server/weddings/special-invitation-actions";
import type { PublicWeddingEvent } from "@/server/weddings/public-wedding";

/**
 * Create a special invitation (Slice 9). The personal link is shown
 * once, immediately after creation — only its hash is stored, so it
 * cannot be shown again. Copy it before leaving the page.
 */
export function SpecialInvitationForm({
  action,
  events,
}: {
  action: (
    previous: SpecialInvitationFormState,
    formData: FormData,
  ) => Promise<SpecialInvitationFormState>;
  events: PublicWeddingEvent[];
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [copied, setCopied] = useState(false);

  const fullLink =
    state.invitePath && typeof window !== "undefined"
      ? `${window.location.origin}${state.invitePath}`
      : state.invitePath;

  async function copyLink() {
    if (!fullLink) return;
    try {
      await navigator.clipboard.writeText(fullLink);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {state.invitePath ? (
        <div className="flex flex-col gap-3 rounded-md border border-wine p-5">
          <p className="text-base font-medium text-ink">
            Personal link for {state.displayName} — copy it now. For
            security it is shown only once and cannot be recovered; if
            it is lost, revoke this invitation and create a new one.
          </p>
          <p className="break-all text-base text-wine">{fullLink}</p>
          <div>
            <Button type="button" variant="secondary" onClick={copyLink}>
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-5">
        {state.error ? (
          <p role="alert" className="text-base font-medium text-wine">
            {state.error}
          </p>
        ) : null}
        <TextField
          id="displayName"
          name="displayName"
          label="Guest display name"
          hint="Exactly as the greeting should read, for example Mama Adaeze."
          required
        />
        <TextField
          id="attendeeLimit"
          name="attendeeLimit"
          label="Attendee limit (including this guest)"
          type="number"
          min={1}
          max={20}
          defaultValue={2}
          required
        />
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-base font-medium text-ink">
            Events this guest may attend
          </legend>
          {events.map((event) => (
            <label
              key={event.id}
              className="flex items-center gap-3 text-base text-ink"
            >
              <input
                type="checkbox"
                name={`event-${event.id}`}
                defaultChecked
                className="h-5 w-5 accent-wine"
              />
              {event.title}
            </label>
          ))}
        </fieldset>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creating…" : "Create personal link"}
        </Button>
      </form>
    </div>
  );
}