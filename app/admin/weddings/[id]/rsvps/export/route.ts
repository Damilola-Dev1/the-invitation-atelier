import { getAdminSession } from "@/server/auth/admin-session";
import { listRsvpsForWedding } from "@/server/rsvp/rsvp-store";
import { getWeddingById } from "@/server/weddings/wedding-store";

/**
 * CSV export of one wedding's RSVPs (Slice 11, DM-04 working
 * decision: included, administrator-only). Guest phone numbers are
 * personal data — this file is for the couple's planning only.
 */
function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { id } = await params;
  const wedding = await getWeddingById(id);
  if (!wedding) {
    return new Response("Not found", { status: 404 });
  }

  const rsvps = await listRsvpsForWedding(id, wedding.slug);
  const eventTitle = (eventId: string) =>
    wedding.events.find((event) => event.id === eventId)?.title ?? eventId;

  const rows = [
    ["Guest name", "Phone", "Attending", "Guests", "Events", "Special invitation", "Submitted"],
    ...rsvps.map((rsvp) => [
      rsvp.guestName,
      rsvp.phone,
      rsvp.attending ? "Yes" : "No",
      String(rsvp.attendeeCount),
      rsvp.eventIds.map(eventTitle).join("; "),
      rsvp.invitationId ? "Yes" : "No",
      rsvp.submittedAt,
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${wedding.slug}-rsvps.csv"`,
      "Cache-Control": "no-store",
    },
  });
}