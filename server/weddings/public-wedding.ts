/**
 * Server-side access to published wedding invitations.
 *
 * This module is the boundary the blueprint requires: the public page
 * receives only published, guest-facing fields. Internal fields (status,
 * admin notes, anything private) never leave the server.
 *
 * Data source: Firestore (Slice 8), falling back to the local demo
 * records when Firebase is not configured or no published wedding
 * matches, so the demo invitation keeps working during development.
 * Callers keep this contract: return the public fields for a
 * published wedding, or null for an unknown, malformed or unpublished
 * slug.
 */

import { getAdminDb } from "@/server/firebase/admin";

export type PublicWeddingEvent = {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  venueName: string;
  address: string;
  /** Optional: omitted until the couple confirms a directions link. */
  directionsUrl?: string;
};

export type PublicWedding = {
  slug: string;
  partnerOneName: string;
  partnerTwoName: string;
  invitationMessage: string;
  dateLabel: string;
  locationLabel: string;
  /** Optional sections: omitted from the page when not supplied. */
  story?: {
    heading: string;
    paragraphs: string[];
  };
  events: PublicWeddingEvent[];
  dressCode?: {
    title: string;
    description: string;
    /** Couple's colour theme; hex values are content, not brand tokens. */
    colours: { name: string; hex: string }[];
  };
  gift?: {
    message: string;
    bankName: string;
    accountName: string;
    accountNumber: string;
  };
  closingMessage: string;
  contactLabel?: string;
};

type WeddingRecord = PublicWedding & {
  status: "draft" | "published";
  /** Admin-only. Must never be returned to a guest. */
  internalNote: string;
};

/*
 * Demo records only. "Ada & David" is the example couple from the
 * blueprint's example URL, not a real client; every detail below is
 * placeholder content for judging the design. Real couples' details,
 * dates, venues and bank information are supplied during setup and
 * are never invented.
 */
const weddingRecords: WeddingRecord[] = [
  {
    slug: "ada-and-david",
    partnerOneName: "Ada",
    partnerTwoName: "David",
    invitationMessage:
      "[PLACEHOLDER: invitation message from the couple, supplied during setup.]",
    dateLabel: "[PLACEHOLDER: wedding date]",
    locationLabel: "[PLACEHOLDER: city]",
    story: {
      heading: "How we met",
      paragraphs: [
        "[PLACEHOLDER: the couple's story, in their own words — how they met, in two or three short paragraphs.]",
        "[PLACEHOLDER: a second paragraph, perhaps the proposal. Sections with no supplied content are omitted from the page entirely.]",
      ],
    },
    events: [
      {
        id: "traditional-wedding",
        title: "Traditional Wedding",
        dateLabel: "[PLACEHOLDER: date]",
        timeLabel: "[PLACEHOLDER: time]",
        venueName: "[PLACEHOLDER: venue name]",
        address: "[PLACEHOLDER: venue address]",
      },
      {
        id: "white-wedding",
        title: "White Wedding & Reception",
        dateLabel: "[PLACEHOLDER: date]",
        timeLabel: "[PLACEHOLDER: time]",
        venueName: "[PLACEHOLDER: venue name]",
        address: "[PLACEHOLDER: venue address]",
      },
    ],
    dressCode: {
      title: "Colours of the day",
      description:
        "[PLACEHOLDER: dress code guidance from the couple, for example aso-ebi colours for family and the palette guests are invited to wear.]",
      colours: [
        { name: "Muted wine", hex: "#702F40" },
        { name: "Champagne", hex: "#D9C7A7" },
        { name: "Sage", hex: "#8A9B84" },
      ],
    },
    gift: {
      message:
        "[PLACEHOLDER: gift message from the couple. Bank details are shown only when the couple supplies and approves them.]",
      bankName: "[PLACEHOLDER: bank name]",
      accountName: "[PLACEHOLDER: account name]",
      accountNumber: "[PLACEHOLDER: account number]",
    },
    closingMessage:
      "[PLACEHOLDER: closing message from the couple, thanking guests.]",
    contactLabel: "[PLACEHOLDER: contact name and number for questions]",
    status: "published",
    internalNote: "Demo record. This note must never reach the guest page.",
  },
  {
    slug: "draft-example",
    partnerOneName: "[PLACEHOLDER: partner one]",
    partnerTwoName: "[PLACEHOLDER: partner two]",
    invitationMessage: "[PLACEHOLDER: invitation message.]",
    dateLabel: "[PLACEHOLDER: wedding date]",
    locationLabel: "[PLACEHOLDER: city]",
    events: [],
    closingMessage: "[PLACEHOLDER: closing message.]",
    status: "draft",
    internalNote: "Unpublished demo: guests must see not-found for this slug.",
  },
];

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const RESERVED_SLUGS = new Set([
  "admin", "api", "wedding", "login", "new", "edit", "preview",
  "rsvps", "invitations", "export", "robots.txt", "favicon.ico",
]);

export function isValidWeddingSlug(slug: string): boolean {
  if (RESERVED_SLUGS.has(slug)) return false;
  return slug.length <= 80 && slugPattern.test(slug);
}

/**
 * Resolve a public wedding by slug. Returns null when the slug is
 * malformed, unknown or not published — the caller renders not-found,
 * so guests cannot tell whether a draft wedding exists.
 */
export async function getPublicWeddingBySlug(
  rawSlug: string,
): Promise<PublicWedding | null> {
  const slug = rawSlug.toLowerCase();
  if (!isValidWeddingSlug(slug)) {
    return null;
  }

  // Firestore first: a published wedding created in the admin.
  try {
    const snapshot = await getAdminDb()
      .collection("weddings")
      .where("slug", "==", slug)
      .where("status", "==", "published")
      .limit(1)
      .get();
    if (!snapshot.empty) {
      const data = snapshot.docs[0].data() as Partial<WeddingRecord>;
      if (data.partnerOneName && data.partnerTwoName) {
        return {
          slug,
          partnerOneName: data.partnerOneName,
          partnerTwoName: data.partnerTwoName,
          invitationMessage: data.invitationMessage ?? "",
          dateLabel: data.dateLabel ?? "",
          locationLabel: data.locationLabel ?? "",
          story: data.story,
          events: Array.isArray(data.events) ? data.events : [],
          dressCode: data.dressCode,
          gift: data.gift,
          closingMessage: data.closingMessage ?? "",
          contactLabel: data.contactLabel,
        };
      }
    }
  } catch {
    // Firebase not configured (or unreachable): fall through to demo.
  }

  const record = weddingRecords.find((wedding) => wedding.slug === slug);
  if (!record || record.status !== "published") {
    return null;
  }

  // Explicitly pick the public fields. Never spread the record:
  // status and internalNote stay on the server.
  return {
    slug: record.slug,
    partnerOneName: record.partnerOneName,
    partnerTwoName: record.partnerTwoName,
    invitationMessage: record.invitationMessage,
    dateLabel: record.dateLabel,
    locationLabel: record.locationLabel,
    story: record.story,
    events: record.events,
    dressCode: record.dressCode,
    gift: record.gift,
    closingMessage: record.closingMessage,
    contactLabel: record.contactLabel,
  };
}