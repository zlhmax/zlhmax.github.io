// 主站同款搜索弹窗的索引：每条含标题、摘要、正文纯文本、日期·阅读时长、封面。
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { byDate, isPublished, plainText } from "../lib/blog";
import { formatDate, readingMinutes } from "../lib/site";

export const GET: APIRoute = async () => {
  const posts = (await getCollection("blog", isPublished)).sort(byDate);
  const entries = posts.map((post) => {
    const d = post.data;
    const body = plainText(post.body ?? "");
    return {
      kind: "post",
      href: `/blog/${post.id}/`,
      title: d.title,
      summary: d.description,
      body,
      category: { name: d.tags[0] ?? "Post", slug: "" },
      meta: `${formatDate(d.date)} · ${readingMinutes(post.body ?? "")} min read`,
      thumb: d.image ?? null,
      text: `${d.title} ${d.description} ${d.tags.join(" ")} ${body}`.toLowerCase(),
    };
  });
  const trips = await getCollection("itinerary");
  for (const trip of trips) {
    const d = trip.data;
    const body = plainText(trip.body ?? "");
    entries.push({
      kind: "work",
      href: `/itinerary/${trip.id}/`,
      title: d.title,
      summary: d.summary,
      body,
      category: { name: "Itinerary", slug: "work" },
      meta: [d.year, d.location].filter(Boolean).join(" · "),
      thumb: d.gallery[0]?.image ?? null,
      text: `${d.title} ${d.summary} ${d.location ?? ""} ${body}`.toLowerCase(),
    });
  }
  return new Response(JSON.stringify(entries), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
