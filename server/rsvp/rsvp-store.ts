import { getAdminDb } from "@/server/firebase/admin";

/**
 * RSVP storage (Slice 11). Responses live in Firestore, scoped to a
 * wedding. Guests never read this collection; only the administrator
 * list/export uses it, after requireAdmin().
 */
export type StoredRsvp = {
  id: string;
  weddingId: string | null;
  weddingSlug: string;
  invitationId: string | null;
  guestName: string;
  phone: string;
  attending: boolean;
  eventIds: string[];
  attendeeCount: number;
  submittedAt: string;
};

export async function listRsvpsForWedding(
  weddingId: string,
  weddingSlug: string,
): Promise<StoredRsvp[]> {
  const snapshot = await getAdminDb()
    .collection("rsvps")
    .where("weddingSlug", "==", weddingSlug)
    .get();
  return snapshot.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        weddingId: typeof data.weddingId === "string" ? data.weddingId : null,
        weddingSlug,
        invitationId:
          typeof data.invitationId === "string" ? data.invitationId : null,
        guestName: String(data.guestName ?? ""),
        phone: String(data.phone ?? ""),
        attending: data.attending === true,
        eventIds: Array.isArray(data.eventIds) ? data.eventIds.map(String) : [],
        attendeeCount:
          typeof data.attendeeCount === "number" ? data.attendeeCount : 0,
        submittedAt: String(data.submittedAt ?? ""),
      };
    })
    .filter((rsvp) => rsvp.weddingId === null || rsvp.weddingId === weddingId)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}