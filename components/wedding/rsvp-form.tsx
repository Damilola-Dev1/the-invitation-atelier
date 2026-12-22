"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import {
  submitRsvp,
  type RsvpFormState,
} from "@/server/rsvp/submit-rsvp";
import type { PublicWeddingEvent } from "@/server/weddings/public-wedding";

/**
 * RSVP form (Slice 6). The server re-validates everything; the
 * allowed events and attendee limit shown here are guidance only.
 */
const initialState: RsvpFormState = { status: "idle", message: "" };

export function RsvpForm({
  weddingSlug,
  inviteToken,
  events,
  allowedEventIds,
  attendeeLimit,
  defaultGuestName,
}: {
  weddingSlug: string;
  inviteToken?: string;
  events: PublicWeddingEvent[];
  allowedEventIds: string[];
  attendeeLimit: number;
  defaultGuestName?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    submitRsvp,
    initialState,
  );
  const [attending, setAttending] = useState<"yes" | "no" | "">("");

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 rounded-panel border border-stone px-6 py-8 text-center shadow-raised"
      >
        <p className="font-display text-title text-wine italic">
          Response received
        </p>
        <p className="text-lead text-ink">{state.message}</p>
        <p className="text-sm text-ink">
          If your plans change, please contact the couple directly.
        </p>
      </div>
    );
  }

  const selectableEvents = events.filter((event) =>
    allowedEventIds.includes(event.id),
  );

  return (
    <form
      action={formAction}
      className="mx-auto flex w-full max-w-xl flex-col gap-6 rounded-panel border border-stone px-6 py-7 shadow-raised"
    >
      <input type="hidden" name="slug" value={weddingSlug} />
      {inviteToken ? (
        <input type="hidden" name="invite" value={inviteToken} />
      ) : null}

      <TextField
        id="rsvp-guest-name"
        label="Your name"
        required
        autoComplete="name"
        defaultValue={defaultGuestName ?? ""}
        maxLength={80}
        name="guestName"
      />
      <TextField
        id="rsvp-phone"
        label="Phone number (optional)"
        hint="Only so the couple can reach you about the day."
        autoComplete="tel"
        inputMode="tel"
        name="phone"
      />

      <fieldset className="flex flex-col gap-3">
        <legend className="text-base font-medium text-ink">
          Will you be attending? *
        </legend>
        {[
          { value: "yes", label: "Joyfully accepts" },
          { value: "no", label: "Regretfully declines" },
        ].map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 items-center gap-3 text-base text-ink"
          >
            <input
              type="radio"
              name="attending"
              value={option.value}
              required
              checked={attending === option.value}
              onChange={() =>
                setAttending(option.value as "yes" | "no")
              }
              className="h-5 w-5 accent-wine"
            />
            {option.label}
          </label>
        ))}
      </fieldset>

      {attending === "yes" ? (
        <>
          <fieldset className="flex flex-col gap-3">
            <legend className="text-base font-medium text-ink">
              Which celebrations will you attend? *
            </legend>
            {selectableEvents.map((event) => (
              <label
                key={event.id}
                className="flex min-h-11 items-center gap-3 text-base text-ink"
              >
                <input
                  type="checkbox"
                  name="eventIds"
                  value={event.id}
                  className="h-5 w-5 accent-wine"
                />
                {event.title}
              </label>
            ))}
          </fieldset>

          <TextField
            id="rsvp-attendee-count"
            label="Number of guests, including you"
            hint={
              attendeeLimit === 1
                ? "Your invitation admits 1 guest."
                : `Your invitation admits up to ${attendeeLimit} guests in total.`
            }
            required
            inputMode="numeric"
            type="number"
            min={1}
            max={attendeeLimit}
            defaultValue={1}
            name="attendeeCount"
          />
        </>
      ) : null}

      {state.status === "error" ? (
        <p role="alert" className="text-base font-medium text-wine">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Sending your response…" : "Send response"}
      </Button>
    </form>
  );
}