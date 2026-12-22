"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth/admin-session";
import {
  isValidWeddingSlug,
  type PublicWeddingEvent,
} from "@/server/weddings/public-wedding";
import {
  createWedding,
  deleteWedding,
  isSlugTaken,
  getWeddingById,
  updateWedding,
  type WeddingInput,
} from "@/server/weddings/wedding-store";

/**
 * Administrator wedding actions (Slice 8). Every action re-verifies
 * the admin session on the server before touching Firestore.
 * Form fields are flat; optional sections are included only when
 * the administrator supplied content for them.
 */

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function parseEvents(formData: FormData): PublicWeddingEvent[] {
  const definitions = [
    { id: "traditional-wedding", prefix: "traditional", title: "Traditional Wedding" },
    { id: "white-wedding", prefix: "white", title: "White Wedding & Reception" },
  ];
  const events: PublicWeddingEvent[] = [];
  for (const definition of definitions) {
    if (formData.get(`${definition.prefix}Enabled`) !== "on") continue;
    const directionsUrl = field(formData, `${definition.prefix}DirectionsUrl`);
    events.push({
      id: definition.id,
      title: field(formData, `${definition.prefix}Title`) || definition.title,
      dateLabel: field(formData, `${definition.prefix}DateLabel`),
      timeLabel: field(formData, `${definition.prefix}TimeLabel`),
      venueName: field(formData, `${definition.prefix}VenueName`),
      address: field(formData, `${definition.prefix}Address`),
      ...(directionsUrl ? { directionsUrl } : {}),
    });
  }
  return events;
}

function parseInput(formData: FormData): WeddingInput | { error: string } {
  const slug = field(formData, "slug").toLowerCase();
  const partnerOneName = field(formData, "partnerOneName");
  const partnerTwoName = field(formData, "partnerTwoName");

  if (!isValidWeddingSlug(slug)) {
    return {
      error:
        "Slug must be lowercase letters, numbers and hyphens, for example ada-and-david.",
    };
  }
  if (!partnerOneName || !partnerTwoName) {
    return { error: "Both partners' names are required." };
  }

  const storyHeading = field(formData, "storyHeading");
  const storyParagraphs = field(formData, "storyParagraphs")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const colours = field(formData, "dressColours")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.*?)\s*(#[0-9a-fA-F]{6})$/);
      return match ? { name: match[1].trim(), hex: match[2] } : null;
    })
    .filter((colour): colour is { name: string; hex: string } =>
      Boolean(colour?.name),
    );

  const giftMessage = field(formData, "giftMessage");

  return {
    slug,
    partnerOneName,
    partnerTwoName,
    invitationMessage: field(formData, "invitationMessage"),
    dateLabel: field(formData, "dateLabel"),
    locationLabel: field(formData, "locationLabel"),
    ...(storyHeading && storyParagraphs.length > 0
      ? { story: { heading: storyHeading, paragraphs: storyParagraphs } }
      : {}),
    events: parseEvents(formData),
    ...(colours.length > 0
      ? {
          dressCode: {
            title: field(formData, "dressTitle") || "Colours of the day",
            description: field(formData, "dressDescription"),
            colours,
          },
        }
      : {}),
    ...(giftMessage
      ? {
          gift: {
            message: giftMessage,
            bankName: field(formData, "giftBankName"),
            accountName: field(formData, "giftAccountName"),
            accountNumber: field(formData, "giftAccountNumber"),
          },
        }
      : {}),
    closingMessage: field(formData, "closingMessage"),
    ...(field(formData, "contactLabel")
      ? { contactLabel: field(formData, "contactLabel") }
      : {}),
    // Publication happens only through the review workflow (Slice 10):
    // the form can move a wedding between draft and in-review, or keep
    // an already approved/published wedding as it is.
    status: (["in-review", "approved", "published"].includes(
      String(formData.get("status")),
    )
      ? String(formData.get("status"))
      : "draft") as WeddingInput["status"],
    internalNote: field(formData, "internalNote"),
  };
}

export type WeddingFormState = { error?: string };

export async function createWeddingAction(
  _previous: WeddingFormState,
  formData: FormData,
): Promise<WeddingFormState> {
  await requireAdmin();
  const input = parseInput(formData);
  if ("error" in input) return input;
  // A new wedding can never start approved or published.
  if (input.status !== "draft" && input.status !== "in-review") {
    input.status = "draft";
  }
  if (await isSlugTaken(input.slug)) {
    return { error: `The slug "${input.slug}" is already in use.` };
  }
  await createWedding(input);
  revalidatePath("/admin");
  redirect("/admin");
}

export async function updateWeddingAction(
  id: string,
  _previous: WeddingFormState,
  formData: FormData,
): Promise<WeddingFormState> {
  await requireAdmin();
  const input = parseInput(formData);
  if ("error" in input) return input;
  // Approved/published can only be kept, never granted by this form;
  // transitions go through the review workflow actions.
  const existing = await getWeddingById(id);
  if (
    (input.status === "approved" || input.status === "published") &&
    existing?.status !== input.status
  ) {
    input.status = existing?.status ?? "draft";
  }
  if (await isSlugTaken(input.slug, id)) {
    return { error: `The slug "${input.slug}" is already in use.` };
  }
  await updateWedding(id, input);
  revalidatePath("/admin");
  revalidatePath(`/wedding/${input.slug}`);
  redirect("/admin");
}

export async function deleteWeddingAction(id: string): Promise<void> {
  await requireAdmin();
  await deleteWedding(id);
  revalidatePath("/admin");
  redirect("/admin");
}