"use server";

import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth/admin-session";
import { getAdminDb } from "@/server/firebase/admin";
import { hashTokenHex } from "@/server/weddings/special-invitations";
import { getWeddingById } from "@/server/weddings/wedding-store";

/**
 * Administrator special-invitation actions (Slice 9). The raw token
 * is generated with a cryptographically secure source, shown to the
 * administrator exactly once in the returned state, and never stored
 * or logged — Firestore holds only its SHA-256 hash.
 */

export type SpecialInvitationFormState = {
  error?: string;
  /** Shown once after creation; cannot be recovered later. */
  invitePath?: string;
  displayName?: string;
};

export async function createSpecialInvitationAction(
  weddingId: string,
  _previous: SpecialInvitationFormState,
  formData: FormData,
): Promise<SpecialInvitationFormState> {
  await requireAdmin();

  const wedding = await getWeddingById(weddingId);
  if (!wedding) {
    return { error: "Wedding not found." };
  }

  const displayNameValue = formData.get("displayName");
  const displayName =
    typeof displayNameValue === "string" ? displayNameValue.trim() : "";
  if (displayName.length < 2 || displayName.length > 80) {
    return { error: "Guest display name must be 2–80 characters." };
  }

  const limitValue = formData.get("attendeeLimit");
  const attendeeLimit =
    typeof limitValue === "string" ? Number.parseInt(limitValue, 10) : NaN;
  if (!Number.isInteger(attendeeLimit) || attendeeLimit < 1 || attendeeLimit > 20) {
    return { error: "Attendee limit must be a whole number from 1 to 20." };
  }

  const weddingEventIds = wedding.events.map((event) => event.id);
  const allowedEventIds = weddingEventIds.filter(
    (eventId) => formData.get(`event-${eventId}`) === "on",
  );
  if (allowedEventIds.length === 0) {
    return { error: "Choose at least one event for this guest." };
  }

  const rawToken = randomBytes(24).toString("base64url");

  await getAdminDb()
    .collection("specialInvitations")
    .add({
      weddingId,
      weddingSlug: wedding.slug,
      displayName,
      allowedEventIds,
      attendeeLimit,
      tokenHash: hashTokenHex(rawToken),
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
    });

  revalidatePath(`/admin/weddings/${weddingId}/invitations`);
  return {
    displayName,
    invitePath: `/wedding/${wedding.slug}?invite=${rawToken}`,
  };
}

export async function revokeSpecialInvitationAction(
  weddingId: string,
  invitationId: string,
): Promise<void> {
  await requireAdmin();
  const ref = getAdminDb().collection("specialInvitations").doc(invitationId);
  const doc = await ref.get();
  // Tenant check: only revoke invitations belonging to this wedding.
  if (doc.exists && doc.data()?.weddingId === weddingId) {
    await ref.update({
      status: "revoked",
      revokedAt: FieldValue.serverTimestamp(),
    });
  }
  revalidatePath(`/admin/weddings/${weddingId}/invitations`);
}