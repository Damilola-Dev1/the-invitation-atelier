"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import type { WeddingFormState } from "@/server/weddings/admin-actions";
import type { StoredWedding } from "@/server/weddings/wedding-store";

/**
 * Administrator wedding form (Slice 8). One form for create and edit.
 * Optional sections (story, dress code, gift) appear on the public
 * invitation only when content is supplied here.
 */

type WeddingFormProps = {
  action: (
    previous: WeddingFormState,
    formData: FormData,
  ) => Promise<WeddingFormState>;
  wedding?: StoredWedding;
  submitLabel: string;
};

const textareaClassName =
  "w-full rounded-md border border-stone bg-porcelain px-4 py-3 text-base text-ink placeholder:text-ink/70";

function TextAreaField({
  id,
  label,
  hint,
  rows = 4,
  defaultValue,
}: {
  id: string;
  label: string;
  hint?: string;
  rows?: number;
  defaultValue?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-medium text-ink">
        {label}
      </label>
      {hint ? <p className="text-sm text-ink">{hint}</p> : null}
      <textarea
        id={id}
        name={id}
        rows={rows}
        defaultValue={defaultValue}
        className={textareaClassName}
      />
    </div>
  );
}

function EventFields({
  prefix,
  title,
  wedding,
}: {
  prefix: "traditional" | "white";
  title: string;
  wedding?: StoredWedding;
}) {
  const eventId =
    prefix === "traditional" ? "traditional-wedding" : "white-wedding";
  const event = wedding?.events.find((item) => item.id === eventId);

  return (
    <fieldset className="flex flex-col gap-5 rounded-md border border-stone p-5">
      <legend className="px-2 text-base font-medium text-ink">{title}</legend>
      <label className="flex items-center gap-3 text-base text-ink">
        <input
          type="checkbox"
          name={`${prefix}Enabled`}
          defaultChecked={wedding ? Boolean(event) : true}
          className="h-5 w-5 accent-wine"
        />
        Include this event
      </label>
      <TextField
        id={`${prefix}Title`}
        name={`${prefix}Title`}
        label="Event title"
        defaultValue={event?.title ?? title}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={`${prefix}DateLabel`}
          name={`${prefix}DateLabel`}
          label="Date (as guests read it)"
          placeholder="Saturday, 14 February 2027"
          defaultValue={event?.dateLabel}
        />
        <TextField
          id={`${prefix}TimeLabel`}
          name={`${prefix}TimeLabel`}
          label="Time"
          placeholder="12:00 noon"
          defaultValue={event?.timeLabel}
        />
      </div>
      <TextField
        id={`${prefix}VenueName`}
        name={`${prefix}VenueName`}
        label="Venue name"
        defaultValue={event?.venueName}
      />
      <TextField
        id={`${prefix}Address`}
        name={`${prefix}Address`}
        label="Venue address"
        defaultValue={event?.address}
      />
      <TextField
        id={`${prefix}DirectionsUrl`}
        name={`${prefix}DirectionsUrl`}
        label="Directions link (optional)"
        type="url"
        defaultValue={event?.directionsUrl}
      />
    </fieldset>
  );
}

export function WeddingForm({ action, wedding, submitLabel }: WeddingFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-8">
      {state.error ? (
        <p role="alert" className="text-base font-medium text-wine">
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="partnerOneName"
          name="partnerOneName"
          label="Partner one"
          required
          defaultValue={wedding?.partnerOneName}
        />
        <TextField
          id="partnerTwoName"
          name="partnerTwoName"
          label="Partner two"
          required
          defaultValue={wedding?.partnerTwoName}
        />
      </div>
      <TextField
        id="slug"
        name="slug"
        label="Invitation link slug"
        hint="Guests will open /wedding/this-slug â€” lowercase and hyphens."
        placeholder="ada-and-david"
        required
        defaultValue={wedding?.slug}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="dateLabel"
          name="dateLabel"
          label="Wedding date (as guests read it)"
          defaultValue={wedding?.dateLabel}
        />
        <TextField
          id="locationLabel"
          name="locationLabel"
          label="City"
          defaultValue={wedding?.locationLabel}
        />
      </div>
      <TextAreaField
        id="invitationMessage"
        label="Invitation message"
        rows={3}
        defaultValue={wedding?.invitationMessage}
      />

      <EventFields prefix="traditional" title="Traditional wedding" wedding={wedding} />
      <EventFields prefix="white" title="White wedding" wedding={wedding} />

      <TextField
        id="storyHeading"
        name="storyHeading"
        label="Story heading (optional)"
        placeholder="How we met"
        defaultValue={wedding?.story?.heading}
      />
      <TextAreaField
        id="storyParagraphs"
        label="Story (optional)"
        hint="Separate paragraphs with a blank line. Leave empty to omit the section."
        rows={6}
        defaultValue={wedding?.story?.paragraphs.join("\n\n")}
      />

      <TextField
        id="dressTitle"
        name="dressTitle"
        label="Dress code title (optional)"
        placeholder="Colours of the day"
        defaultValue={wedding?.dressCode?.title}
      />
      <TextAreaField
        id="dressDescription"
        label="Dress code guidance (optional)"
        rows={3}
        defaultValue={wedding?.dressCode?.description}
      />
      <TextAreaField
        id="dressColours"
        label="Dress code colours (optional)"
        hint="One per line: name then hex, for example: Muted wine #702F40"
        rows={4}
        defaultValue={wedding?.dressCode?.colours
          .map((colour) => `${colour.name} ${colour.hex}`)
          .join("\n")}
      />

      <TextAreaField
        id="giftMessage"
        label="Gift message (optional)"
        hint="The gift section appears only when a message is supplied. Bank details are public once published â€” only enter details the couple approved for publication."
        rows={3}
        defaultValue={wedding?.gift?.message}
      />
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField
          id="giftBankName"
          name="giftBankName"
          label="Bank name"
          defaultValue={wedding?.gift?.bankName}
        />
        <TextField
          id="giftAccountName"
          name="giftAccountName"
          label="Account name"
          defaultValue={wedding?.gift?.accountName}
        />
        <TextField
          id="giftAccountNumber"
          name="giftAccountNumber"
          label="Account number"
          defaultValue={wedding?.gift?.accountNumber}
        />
      </div>

      <TextAreaField
        id="closingMessage"
        label="Closing message"
        rows={3}
        defaultValue={wedding?.closingMessage}
      />
      <TextField
        id="contactLabel"
        name="contactLabel"
        label="Contact for questions (optional)"
        defaultValue={wedding?.contactLabel}
      />
      <TextAreaField
        id="internalNote"
        label="Internal note (never shown to guests)"
        rows={2}
        defaultValue={wedding?.internalNote}
      />

      <div className="flex flex-col gap-2">
        <label htmlFor="status" className="text-base font-medium text-ink">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={wedding?.status ?? "draft"}
          className={textareaClassName}
        >
          <option value="draft">Draft â€” guests see not-found</option>
          <option value="in-review">In review â€” couple is checking the preview</option>
          {wedding?.status === "approved" ? (
            <option value="approved">Approved â€” ready to publish</option>
          ) : null}
          {wedding?.status === "published" ? (
            <option value="published">Published â€” guests can open the link</option>
          ) : null}
        </select>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Savingâ€¦" : submitLabel}
      </Button>
    </form>
  );
}