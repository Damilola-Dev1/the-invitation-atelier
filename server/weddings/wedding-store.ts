import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/server/firebase/admin";
import type { PublicWedding } from "@/server/weddings/public-wedding";

/**
 * Administrator wedding storage (Slice 8). Weddings live in the
 * Firestore `weddings` collection; each document is one tenant.
 * All access is server-side through the Admin SDK, and every caller
 * must have passed requireAdmin() first â€” the Admin SDK bypasses
 * Security Rules, so authorization is this code's job.
 */
export type WeddingStatus = "draft" | "in-review" | "approved" | "published";

export type StoredWedding = PublicWedding & {
  id: string;
  status: WeddingStatus;
  internalNote: string;
  /** Set when the couple's approval is recorded (Slice 10). */
  coupleApprovedAt?: string;
};

export type WeddingInput = PublicWedding & {
  status: WeddingStatus;
  internalNote: string;
};

const collection = () => getAdminDb().collection("weddings");

function toStoredWedding(
  id: string,
  data: FirebaseFirestore.DocumentData,
): StoredWedding {
  return {
    id,
    slug: String(data.slug ?? ""),
    partnerOneName: String(data.partnerOneName ?? ""),
    partnerTwoName: String(data.partnerTwoName ?? ""),
    invitationMessage: String(data.invitationMessage ?? ""),
    dateLabel: String(data.dateLabel ?? ""),
    locationLabel: String(data.locationLabel ?? ""),
    story: data.story ?? undefined,
    events: Array.isArray(data.events) ? data.events : [],
    dressCode: data.dressCode ?? undefined,
    gift: data.gift ?? undefined,
    closingMessage: String(data.closingMessage ?? ""),
    contactLabel: data.contactLabel ?? undefined,
    status: ["in-review", "approved", "published"].includes(data.status)
      ? (data.status as WeddingStatus)
      : "draft",
    coupleApprovedAt:
      typeof data.coupleApprovedAt === "string"
        ? data.coupleApprovedAt
        : undefined,
    internalNote: String(data.internalNote ?? ""),
  };
}

export async function listWeddings(): Promise<StoredWedding[]> {
  const snapshot = await collection().orderBy("createdAt", "desc").get();
  return snapshot.docs.map((doc) => toStoredWedding(doc.id, doc.data()));
}

export async function getWeddingById(
  id: string,
): Promise<StoredWedding | null> {
  const doc = await collection().doc(id).get();
  return doc.exists ? toStoredWedding(doc.id, doc.data() ?? {}) : null;
}

/** True when another wedding already uses this slug. */
export async function isSlugTaken(
  slug: string,
  exceptId?: string,
): Promise<boolean> {
  const snapshot = await collection()
    .where("slug", "==", slug)
    .limit(2)
    .get();
  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

export async function createWedding(input: WeddingInput): Promise<string> {
  const doc = await collection().add({
    ...input,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return doc.id;
}

export async function updateWedding(
  id: string,
  input: WeddingInput,
): Promise<void> {
  await collection()
    .doc(id)
    .set(
      { ...input, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
}

export async function deleteWedding(id: string): Promise<void> {
  await collection().doc(id).delete();
}