import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import { slugify, withBase } from "./site";

export type Post = CollectionEntry<"blog">;
export type Author = CollectionEntry<"authors">;
export type Series = CollectionEntry<"series">;

/**
 * Whether a post is out: not a draft, and not dated in the future (a post
 * dated next Tuesday appears in the first build after next Tuesday).
 * Development shows everything, so drafts and scheduled posts can be read.
 */
export function isPublished(post: Post): boolean {
  if (import.meta.env.DEV) return true;
  return !post.data.draft && post.data.date.getTime() <= Date.now();
}

/** Newest first. */
export const byDate = (a: Post, b: Post) => b.data.date.getTime() - a.data.date.getTime();

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection("blog", isPublished)).sort(byDate);
}

/** A post's address, including the base path. */
export const postUrl = (post: Post | string) => withBase(`/blog/${typeof post === "string" ? post : post.id}/`);
export const authorUrl = (id: string) => withBase(`/authors/${id}/`);
export const seriesUrl = (id: string) => withBase(`/series/${id}/`);
export const tagSlug = (tag: string) => slugify(tag);
export const tagUrl = (tag: string) => withBase(`/tags/${tagSlug(tag)}/`);

/** The id a reference holds, whether Astro resolved it ({ id }) or the section gallery passed a bare file name. */
export function refId(value: string | { id: string } | undefined): string | undefined {
  return typeof value === "string" ? value : value?.id;
}

/** Every tag used by `posts`, A–Z, with the posts that carry it (newest first). */
export function postsByTag(posts: Post[]): Array<{ tag: string; slug: string; posts: Post[] }> {
  const tags = new Map<string, { tag: string; slug: string; posts: Post[] }>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = tagSlug(tag);
      if (!slug) continue;
      if (!tags.has(slug)) tags.set(slug, { tag, slug, posts: [] });
      tags.get(slug)!.posts.push(post);
    }
  }
  return [...tags.values()].sort((a, b) => a.tag.localeCompare(b.tag));
}

/** A series' posts, in part order (then date). */
export function postsInSeries(posts: Post[], seriesId: string): Post[] {
  return posts
    .filter((post) => refId(post.data.series) === seriesId)
    .sort((a, b) => (a.data.seriesPart ?? 999) - (b.data.seriesPart ?? 999) || a.data.date.getTime() - b.data.date.getTime());
}

/** Posts to read next: most tags in common, then the same series, then the newest. */
export function relatedPosts(post: Post, posts: Post[], limit: number): Post[] {
  const tags = new Set(post.data.tags.map(tagSlug));
  const series = refId(post.data.series);
  return posts
    .filter((other) => other.id !== post.id)
    .map((other) => ({
      other,
      score: other.data.tags.filter((tag) => tags.has(tagSlug(tag))).length * 2 + (series && refId(other.data.series) === series ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || byDate(a.other, b.other))
    .slice(0, limit)
    .map(({ other }) => other);
}

/** Posts grouped by year, newest year first. */
export function postsByYear(posts: Post[]): Array<{ year: number; posts: Post[] }> {
  const years = new Map<number, Post[]>();
  for (const post of posts) {
    const year = post.data.date.getUTCFullYear();
    if (!years.has(year)) years.set(year, []);
    years.get(year)!.push(post);
  }
  return [...years.entries()].sort((a, b) => b[0] - a[0]).map(([year, list]) => ({ year, posts: list }));
}

/** An author entry from a reference or file name. */
export async function authorOf(value: string | { id: string }): Promise<Author | undefined> {
  const id = refId(value);
  return id ? getEntry("authors", id) : undefined;
}

/** A series entry from a reference or file name. */
export async function seriesOf(value: string | { id: string } | undefined): Promise<Series | undefined> {
  const id = refId(value);
  return id ? getEntry("series", id) : undefined;
}

/** 正文 Markdown → 纯文本（去掉代码块、图片、链接地址、标题符号、强调符号等）。 */
export function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/^\s{0,3}[-*+]\s+/gm, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** 估算一段文字的「视觉宽度」：中日韩文字/全角标点 = 1，拉丁字母数字空格 ≈ 0.42。 */
export function textWidth(text: string): number {
  let w = 0;
  for (const ch of text) {
    w += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/.test(ch) ? 1 : 0.42;
  }
  return w;
}

/**
 * 列表行的摘要：原摘要 + 正文开头，凑到统一宽度（约 4 行，按 1128px 栏宽 / 18px 字号 ≈ 每行 62.6 字宽）。
 * 目标宽度 238（18px 字号下每行 ≈ 62.6 字宽 → 约 3.8 行），句末标点收尾（下限 198，上限 247，保证落在第 4 行）。
 */
export function excerptFor(post: Post, target = 238, min = 198, max = 247): string {
  const desc = post.data.description.trim();
  // 正文先去掉标题行（「## 它能做什么」之类），免得摘要里出现半截小标题
  const body = plainText((post.body ?? "").replace(/^\s{0,3}#{1,6}\s+.*$/gm, ""));
  const source = `${desc} ${body}`.replace(/\s+/g, " ").trim();

  // 累加到目标宽度
  let acc = "";
  for (const ch of source) {
    if (textWidth(acc) >= target) break;
    acc += ch;
  }
  // 找最近的句末标点收尾（在前 max 宽度内、且不短于 min）
  const ends = /[。！？；.!?;]/g;
  let cut = -1;
  for (let m = ends.exec(acc); m; m = ends.exec(acc)) {
    const w = textWidth(acc.slice(0, m.index + 1));
    if (w <= max && w >= min) cut = m.index + 1;
  }
  if (cut > 0) return acc.slice(0, cut).trim();
  // 没有合适句末：在最近空格/逗号处收尾，否则直接截断加省略号
  const spaceAt = acc.lastIndexOf(" ", acc.length - 1);
  if (spaceAt > 0 && textWidth(acc.slice(0, spaceAt)) >= min) return acc.slice(0, spaceAt).trim() + "…";
  return acc.replace(/[\s，,、：:]+$/, "") + "…";
}
