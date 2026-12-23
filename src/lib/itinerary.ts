import { getCollection, type CollectionEntry } from "astro:content";

export type Trip = CollectionEntry<"itinerary">;

/** All trips in the order set by frontmatter `order` (same as the original site). */
export async function getTrips(): Promise<Trip[]> {
  const trips = await getCollection("itinerary");
  return trips.sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
}

export function tripHref(trip: Trip): string {
  return `/itinerary/${trip.id}.html`;
}

/** "2026 · Cambodia · Siem Reap" */
export function tripMeta(trip: Trip): string {
  return [trip.data.year, trip.data.location].filter(Boolean).join(" · ");
}

export function tripCover(trip: Trip) {
  return trip.data.gallery[0];
}
