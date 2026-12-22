"use server";

import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth/admin-session";
import { getAdminDb } from "@/server/firebase/admin";
import {
  getWeddingById,
  type WeddingStatus,
} from "@/server/weddings/wedding-store";

/**
 * Review and publication workflow (Slice 10).
 *
 * draft â”€â”€â–º in-review â”€â”€â–º approved â”€â”€â–º published
 *   â–²           â”‚             â”‚             â”‚
 *   â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  (revision / unpublish)
 *
 * Transitions are enforced here on the server: a wedding cannot be
 * published before the couple's approval is recorded, and guests
 * only ever see published weddings. The administrator records the
 * couple's approval after they review the preview (managed service:
 * couples have no account in the MVP).
 */
const allowedTransitions: Record<WeddingStatus, WeddingStatus[]> = {
  draft: ["in-review"],
  "in-review": ["draft", "approved"],
  approved: ["draft", "published"],
  published: ["draft"],
};

export async function transitionWeddingAction(
  id: string,
  target: WeddingStatus,
): Promise<void> {
  const session = await requireAdmin();
  const wedding = await getWeddingById(id);
  if (!wedding) {
    redirect("/admin");
  }

  if (!allowedTransitions[wedding.status].includes(target)) {
    // Invalid transition: change nothing.
    redirect(`/admin/weddings/${id}`);
  }

  const update: Record<string, unknown> = {
    status: target,
    updatedAt: FieldValue.serverTimestamp(),
  };
  if (target === "approved") {
    update.coupleApprovedAt = new Date().toISOString();
    update.coupleApprovedRecordedBy = session.email;
  }
  if (target === "draft") {
    update.coupleApprovedAt = FieldValue.delete();
    update.coupleApprovedRecordedBy = FieldValue.delete();
  }

  await getAdminDb().collection("weddings").doc(id).update(update);
  revalidatePath("/admin");
  revalidatePath(`/admin/weddings/${id}`);
  revalidatePath(`/wedding/${wedding.slug}`);
  redirect(`/admin/weddings/${id}`);
}