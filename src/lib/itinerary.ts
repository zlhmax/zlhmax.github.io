import { getCollection, type CollectionEntry } from "astro:content";

export type Trip = CollectionEntry<"itinerary">;

/** All trips in the order set by frontmatter `order` (same as the original site). */
export async function getTrips(): Promise<Trip[]> {
  const trips = await getCollection("itinerary");
  return trips.sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
}

export function tripHref(trip: Trip): string {
  return `/itinerary/${trip.id}/`;
}

/** "2026 · Cambodia · Siem Reap" */
export function tripMeta(trip: Trip): string {
  return [trip.data.year, trip.data.location].filter(Boolean).join(" · ");
}

/** 完整拍摄日期：正文首行「吴哥窟 · 26-06-2026」里的 DD-MM-YYYY，或 frontmatter date */
export function tripDate(trip: Trip): Date | undefined {
  if (trip.data.date) return trip.data.date;
  const m = (trip.body ?? "").match(/(?:^|\n)[^\n]*?·\s*(\d{1,2})-(\d{1,2})-(\d{4})\s*(?:\n|$)/);
  return m ? new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]))) : undefined;
}

export function tripCover(trip: Trip) {
  return trip.data.gallery[0];
}
