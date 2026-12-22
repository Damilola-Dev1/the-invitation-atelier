import { createHash, timingSafeEqual } from "node:crypto";
import { getAdminDb } from "@/server/firebase/admin";

/**
 * Special invitation resolution (Slices 5 + 9).
 *
 * A special invitation link carries a secret token. Only its SHA-256
 * hash is stored — never the raw token — and the token is resolved
 * on the server. A valid token sets the greeting and the RSVP scope
 * (which events, how many attendees); it does not prove who the
 * guest is and grants no other permission.
 *
 * Real invitations live in Firestore (Slice 9, created in the admin,
 * raw token shown once, revocable). The two demo records remain as a
 * fallback so the demo invitation keeps working in development.
 */

export type SpecialInvitationContext = {
  invitationId: string;
  weddingSlug: string;
  displayName: string;
  allowedEventIds: string[];
  attendeeLimit: number;
};

export type StoredSpecialInvitation = SpecialInvitationContext & {
  weddingId: string;
  status: "active" | "revoked";
};

type SpecialInvitationRecord = SpecialInvitationContext & {
  tokenHash: string;
  status: "active" | "revoked";
};

const demoInvitations: SpecialInvitationRecord[] = [
  {
    invitationId: "demo-special-guest",
    weddingSlug: "ada-and-david",
    displayName: "Mama Adaeze",
    allowedEventIds: ["traditional-wedding", "white-wedding"],
    attendeeLimit: 4,
    tokenHash:
      "9585a1d735b3279c43ff2ccf2ad9176fbc47cb12c064870bfef769ec4a9b9d82",
    status: "active",
  },
  {
    invitationId: "demo-white-wedding-only",
    weddingSlug: "ada-and-david",
    displayName: "Uncle Tunde",
    allowedEventIds: ["white-wedding"],
    attendeeLimit: 1,
    tokenHash:
      "74b8623e4316bb647c0d6dcc21b3c404569968ec1b3746bfe175e0d58e62a7b8",
    status: "active",
  },
];

export function hashTokenHex(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/**
 * Resolve a raw token for a wedding. Returns null for a missing,
 * malformed, unknown, revoked or wrong-wedding token — the guest
 * simply sees the general invitation, with no hint about which case
 * it was. The raw token is never logged or returned.
 */
export async function resolveSpecialInvitation(
  weddingSlug: string,
  rawToken: string | undefined,
): Promise<SpecialInvitationContext | null> {
  if (!rawToken || rawToken.length < 8 || rawToken.length > 200) {
    return null;
  }

  const presentedHashHex = hashTokenHex(rawToken);

  // Firestore first: real invitations created in the admin.
  try {
    const snapshot = await getAdminDb()
      .collection("specialInvitations")
      .where("tokenHash", "==", presentedHashHex)
      .where("weddingSlug", "==", weddingSlug)
      .where("status", "==", "active")
      .limit(1)
      .get();
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      const data = doc.data();
      return {
        invitationId: doc.id,
        weddingSlug,
        displayName: String(data.displayName ?? ""),
        allowedEventIds: Array.isArray(data.allowedEventIds)
          ? data.allowedEventIds.map(String)
          : [],
        attendeeLimit:
          typeof data.attendeeLimit === "number" ? data.attendeeLimit : 1,
      };
    }
  } catch {
    // Firebase not configured (or unreachable): fall through to demo.
  }

  const presentedHash = Buffer.from(presentedHashHex, "hex");
  for (const record of demoInvitations) {
    if (record.weddingSlug !== weddingSlug || record.status !== "active") {
      continue;
    }
    const storedHash = Buffer.from(record.tokenHash, "hex");
    if (
      storedHash.length === presentedHash.length &&
      timingSafeEqual(storedHash, presentedHash)
    ) {
      return {
        invitationId: record.invitationId,
        weddingSlug: record.weddingSlug,
        displayName: record.displayName,
        allowedEventIds: record.allowedEventIds,
        attendeeLimit: record.attendeeLimit,
      };
    }
  }

  return null;
}

/** Administrator list for one wedding. Never includes token hashes. */
export async function listSpecialInvitations(
  weddingId: string,
): Promise<StoredSpecialInvitation[]> {
  const snapshot = await getAdminDb()
    .collection("specialInvitations")
    .where("weddingId", "==", weddingId)
    .get();
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      invitationId: doc.id,
      weddingId,
      weddingSlug: String(data.weddingSlug ?? ""),
      displayName: String(data.displayName ?? ""),
      allowedEventIds: Array.isArray(data.allowedEventIds)
        ? data.allowedEventIds.map(String)
        : [],
      attendeeLimit:
        typeof data.attendeeLimit === "number" ? data.attendeeLimit : 1,
      status: data.status === "revoked" ? "revoked" : "active",
    };
  });
}