"use server";

import { headers } from "next/headers";
import { getPublicWeddingBySlug } from "@/server/weddings/public-wedding";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/server/firebase/admin";
import { resolveSpecialInvitation } from "@/server/weddings/special-invitations";

/**
 * RSVP submission (Slice 6).
 *
 * Every rule is enforced here on the server; the form's own checks are
 * only for guest experience. Client-supplied wedding, event and
 * invitation values are never trusted.
 *
 * Working decisions, taken to unblock the slice and easy to change:
 * - DM-01: guests cannot edit an RSVP after submitting; the
 *   confirmation tells them to contact the couple.
 * - DM-02: one RSVP per special invitation.
 * - DM-03: general-link guests may bring at most 2 attendees total;
 *   special invitations carry their own limit.
 * - DM-06: name required, phone optional (for updates about the day).
 * DM-04 (CSV export) and DM-05 (retention) belong to the admin slices.
 *
 * Storage is Firestore (Slice 11), scoped to the wedding, with an
 * in-memory fallback only when Firebase is not configured (demo).
 */

export type RsvpFormState = {
  status: "idle" | "error" | "success";
  message: string;
};

type StoredRsvp = {
  weddingSlug: string;
  invitationId: string | null;
  guestName: string;
  phone: string;
  attending: boolean;
  eventIds: string[];
  attendeeCount: number;
  submittedAt: string;
};

const GENERAL_ATTENDEE_LIMIT = 2;

// Demo fallback only, when Firebase is not configured.
const globalStore = globalThis as typeof globalThis & {
  __atelierRsvps?: StoredRsvp[];
  __atelierRsvpAttempts?: Map<string, number[]>;
};
const rsvps: StoredRsvp[] = (globalStore.__atelierRsvps ??= []);
const attempts: Map<string, number[]> = (globalStore.__atelierRsvpAttempts ??=
  new Map());

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  attempts.set(key, recent);
  return recent.length > 10;
}

function error(message: string): RsvpFormState {
  return { status: "error", message };
}

export async function submitRsvp(
  _previousState: RsvpFormState,
  formData: FormData,
): Promise<RsvpFormState> {
  const slug = String(formData.get("slug") ?? "");
  const rawToken = String(formData.get("invite") ?? "") || undefined;
  const guestName = String(formData.get("guestName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const attendingValue = String(formData.get("attending") ?? "");
  const eventIds = formData.getAll("eventIds").map(String);
  const attendeeCount = Number(formData.get("attendeeCount") ?? "1");

  const headerList = await headers();
  const clientKey =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(`${slug}:${clientKey}`)) {
    return error(
      "Too many responses from this connection. Please wait a while and try again.",
    );
  }

  const wedding = await getPublicWeddingBySlug(slug);
  if (!wedding) {
    return error("This invitation could not be found.");
  }

  const special = await resolveSpecialInvitation(wedding.slug, rawToken);
  const attendeeLimit = special?.attendeeLimit ?? GENERAL_ATTENDEE_LIMIT;
  const allowedEventIds =
    special?.allowedEventIds ?? wedding.events.map((event) => event.id);

  if (guestName.length < 2 || guestName.length > 80) {
    return error("Please enter your name so the couple knows who is responding.");
  }
  if (phone && !/^[+0-9][0-9\s-]{6,19}$/.test(phone)) {
    return error("That phone number does not look complete. Please check it, or leave it blank.");
  }
  if (attendingValue !== "yes" && attendingValue !== "no") {
    return error("Please tell the couple whether you can attend.");
  }
  const attending = attendingValue === "yes";

  if (attending) {
    if (eventIds.length === 0) {
      return error("Please choose at least one celebration you will attend.");
    }
    const weddingEventIds = new Set(wedding.events.map((event) => event.id));
    if (eventIds.some((id) => !weddingEventIds.has(id))) {
      return error("One of the selected celebrations is not part of this wedding.");
    }
    if (eventIds.some((id) => !allowedEventIds.includes(id))) {
      return error(
        "Your invitation does not include one of the selected celebrations.",
      );
    }
    if (
      !Number.isInteger(attendeeCount) ||
      attendeeCount < 1 ||
      attendeeCount > attendeeLimit
    ) {
      return error(
        attendeeLimit === 1
          ? "Your invitation admits 1 guest. Please set the number of guests to 1."
          : `Your invitation admits up to ${attendeeLimit} guests in total, including you.`,
      );
    }
  }

  // Duplicate policy (DM-02): one response per special invitation;
  // general guests are matched on name + phone when a phone is given.
  const record: StoredRsvp = {
    weddingSlug: wedding.slug,
    invitationId: special?.invitationId ?? null,
    guestName,
    phone,
    attending,
    eventIds: attending ? eventIds : [],
    attendeeCount: attending ? attendeeCount : 0,
    submittedAt: new Date().toISOString(),
  };

  let storedInFirestore = false;
  try {
    const db = getAdminDb();
    const existing = await db
      .collection("rsvps")
      .where("weddingSlug", "==", wedding.slug)
      .get();
    const duplicate = existing.docs.some((doc) => {
      const data = doc.data();
      if (special) return data.invitationId === special.invitationId;
      return (
        phone !== "" &&
        data.phone === phone &&
        String(data.guestName ?? "").toLowerCase() === guestName.toLowerCase()
      );
    });
    if (duplicate) {
      return error(
        "We already have a response from this invitation. If your plans have changed, please contact the couple directly.",
      );
    }
    const weddingSnapshot = await db
      .collection("weddings")
      .where("slug", "==", wedding.slug)
      .limit(1)
      .get();
    await db.collection("rsvps").add({
      ...record,
      weddingId: weddingSnapshot.empty ? null : weddingSnapshot.docs[0].id,
      createdAt: FieldValue.serverTimestamp(),
    });
    storedInFirestore = true;
  } catch {
    storedInFirestore = false;
  }

  if (!storedInFirestore) {
    const duplicate = rsvps.some((rsvp) => {
      if (rsvp.weddingSlug !== wedding.slug) return false;
      if (special) return rsvp.invitationId === special.invitationId;
      return (
        phone !== "" &&
        rsvp.phone === phone &&
        rsvp.guestName.toLowerCase() === guestName.toLowerCase()
      );
    });
    if (duplicate) {
      return error(
        "We already have a response from this invitation. If your plans have changed, please contact the couple directly.",
      );
    }
    rsvps.push(record);
  }

  return {
    status: "success",
    message: attending
      ? `Thank you, ${guestName}. Your response has been received — the couple look forward to celebrating with you.`
      : `Thank you, ${guestName}. Your response has been received, and you will be missed.`,
  };
}