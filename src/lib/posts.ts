import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"posts">;

/** All posts, newest first (same order as the reference site). */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("posts", (post) =>
    import.meta.env.PROD ? post.data.draft !== true : true
  );
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Plain-text description used for meta tags and RSS when frontmatter has none. */
export function plainText(post: Post, limit = 140): string {
  return (post.body ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limit);
}

export function descriptionOf(post: Post): string {
  return post.data.description?.trim() || plainText(post);
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 12/21/2026 — as shown next to titles and in lists. */
export function formatDate(d: Date): string {
  return `${d.getUTCMonth() + 1}/${pad(d.getUTCDate())}/${d.getUTCFullYear()}`;
}

/** 12/21 — used in the Journal archive. */
export function formatShortDate(d: Date): string {
  return `${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}`;
}

/** Plain-text summary of the markdown body, truncated to `limit` characters (home feed). */
export function summary(post: Post, limit = 400): string {
  const text = (post.body ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\s#+\s*(?=\n|$)/g, "")
    .replace(/^\s*>+\s*/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/(^|\s)>\s+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > limit ? text.slice(0, limit) + "…" : text;
}

export function displayTitle(post: Post): string {
  return post.data.title?.trim() || formatDate(post.data.pubDate);
}

/** First 30 characters of the plain-text body, followed by an ellipsis. */
export function excerpt(post: Post): string {
  const text = (post.body ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 30 ? text.slice(0, 30) + "…" : text;
}

/** "3 October 2026"（en-GB 长日期，UTC）——与原站文章页 byline 的 Published 一致 */
export function formatLongDate(d: Date): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(d);
}

/** 阅读时长（230 词/分，去掉代码块），最少 1 分钟——同原站 readingMinutes */
export function readingMinutes(post: Post): number {
  const prose = (post.body ?? "").replace(/```[a-z]*[^\n]*\n[\s\S]*?```/g, " ");
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function postHref(post: Post): string {
  return `/posts/${post.id}/`;
}

import type { Trip } from "./itinerary";

/** 标签 → URL 片段：小写、空格换连字符（"Site building" → "site-building"） */
export function tagSlug(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, "-");
}

/** 汇总所有标签（文章 + 行程），保留首次出现的显示名，按名称排序 */
export function collectTags(posts: Post[], trips: Trip[] = []): { tag: string; slug: string; count: number }[] {
  const map = new Map<string, { tag: string; count: number }>();
  const add = (t: string) => {
    const slug = tagSlug(t);
    const hit = map.get(slug);
    if (hit) hit.count += 1;
    else map.set(slug, { tag: t, count: 1 });
  };
  for (const post of posts) for (const t of post.data.tags ?? []) add(t);
  for (const trip of trips) for (const t of trip.data.tags ?? []) add(t);
  return [...map.entries()]
    .map(([slug, v]) => ({ tag: v.tag, slug, count: v.count }))
    .sort((a, b) => a.tag.localeCompare(b.tag, "en", { sensitivity: "base" }));
}

/** 按标签分组（文章 + 行程），按总数降序、同数按名称排序 */
export function groupByTag(
  posts: Post[],
  trips: Trip[] = [],
): { tag: string; slug: string; count: number; posts: Post[]; trips: Trip[] }[] {
  const map = new Map<string, { tag: string; posts: Post[]; trips: Trip[] }>();
  const bucket = (t: string) => {
    const slug = tagSlug(t);
    let hit = map.get(slug);
    if (!hit) {
      hit = { tag: t, posts: [], trips: [] };
      map.set(slug, hit);
    }
    return hit;
  };
  for (const post of posts) for (const t of post.data.tags ?? []) bucket(t).posts.push(post);
  for (const trip of trips) for (const t of trip.data.tags ?? []) bucket(t).trips.push(trip);
  return [...map.entries()]
    .map(([slug, v]) => ({ tag: v.tag, slug, count: v.posts.length + v.trips.length, posts: v.posts, trips: v.trips }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "en", { sensitivity: "base" }));
}
