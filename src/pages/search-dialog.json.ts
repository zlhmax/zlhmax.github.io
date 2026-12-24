// 搜索弹窗索引（移植旧站 search-dialog.json）：文章 + 照片行程，含标题、摘要、正文纯文本、meta
import type { APIRoute } from "astro";
import { displayTitle, formatDate, descriptionOf, getPosts, readingMinutes, summary } from "../lib/posts";
import { getTrips, tripMeta } from "../lib/itinerary";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const entries = posts.map((post) => {
    const body = summary(post, 1000000);
    const d = post.data.pubDate;
    return {
      kind: "post",
      href: `/posts/${post.id}/`,
      title: displayTitle(post),
      summary: descriptionOf(post),
      body,
      meta: `${formatDate(d)} · ${readingMinutes(post)} min read`,
      text: `${displayTitle(post)} ${descriptionOf(post)} ${(post.data.tags ?? []).join(" ")} ${body}`.toLowerCase(),
    };
  });
  const trips = await getTrips();
  for (const trip of trips) {
    const body = summary(trip as unknown as Parameters<typeof summary>[0], 1000000);
    const meta = tripMeta(trip);
    entries.push({
      kind: "trip",
      href: `/itinerary/${trip.id}/`,
      title: trip.data.title,
      summary: trip.data.summary ?? "",
      body,
      meta,
      text: `${trip.data.title} ${trip.data.summary ?? ""} ${meta} Travel Photography ${body}`.toLowerCase(),
    });
  }
  return new Response(JSON.stringify(entries), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
