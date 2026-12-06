// The site's content: the content collections loaded from seed/
// (src/content.config.ts), in the order the pages list them, and the little
// that several pages share. A page reads an entry's data, follows
// its references with getEntry(), and renders its body with render().
import type { ImageMetadata } from "astro"
import { getCollection, getEntries, type CollectionEntry } from "astro:content"

export type Person = CollectionEntry<"people">
export type Category = CollectionEntry<"categories">
export type Post = CollectionEntry<"posts">
export type Project = CollectionEntry<"projects">

/** An image for <Image>: its URL, its size and its alt text. */
export interface Photo {
  src: ImageMetadata
  width: number
  height: number
  alt: string
}

/**
 * The widths every photo is made in, wherever it shows; each image's
 * `sizes` picks one. One list shared by the cards, lists and pages means a
 * photo shown in several places is made once. 1280 covers a phone at 3x;
 * 1600 is the largest, a little under 2x for a post's cover or a gallery
 * photo on a wide screen, which doesn't show in a photo and is a third
 * lighter.
 */
export const WIDTHS = [400, 640, 960, 1280, 1600]

type Asset = { image: ImageMetadata; alt?: string }

/** An image from the seed files as a Photo. Its size is the original's. */
export function photoOf(asset?: Asset): Photo | undefined {
  if (!asset) return undefined
  return { src: asset.image, width: asset.image.width, height: asset.image.height, alt: asset.alt ?? "" }
}

/** The photos among embedded assets, in order. */
export const photosOf = (assets: Asset[] = []) =>
  assets.map(photoOf).filter((photo): photo is Photo => photo !== undefined)

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) =>
  a.data.order - b.data.order

/** The people, in their order on the Team page. */
export const people = (await getCollection("people")).sort(byOrder)

/** The posts, newest first. */
export const posts = (await getCollection("posts")).sort(
  (a, b) => b.data.date.getTime() - a.data.date.getTime()
)

/** The projects, in their order on the homepage. */
export const projects = (await getCollection("projects")).sort(byOrder)

/** The link-preview image for pages without their own: the first project's first photo, as on the homepage. */
export const leadPhoto = photosOf(projects[0]?.data.gallery)[0]

/** The categories with posts, in their order in Nohead. */
export const categories = (await getCollection("categories"))
  .sort(byOrder)
  .filter((category) => posts.some((post) => post.data.category.id === category.id))

export const categoryHref = (category: Category) => `/categories/${category.data.slug}`

/** A post's authors; unpublished people aren't in the collection, so they're left out. */
export const authorsOf = async (post: Post) =>
  (await getEntries(post.data.authors)).filter((author) => author !== undefined)

/** Whether the person wrote, or co-wrote, the post. */
export const byAuthor = (post: Post, person: Person) =>
  post.data.authors.some((author) => author.id === person.id)

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-IE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })

/** 文章摘要（用于列表页）：summary + 正文开头，清理 Markdown 后截断。
 *  约 110 字可填满 6 行（列表栏宽 ≈ 270px、0.95rem 字号）。
 *  summary 与 body 之间用空行拼接，正文各行的标题/引用/列表标记才能按行首匹配。 */
export function excerptOf(post: Post, max = 110): string {
  const raw = `${post.data.summary ?? ""}\n\n${post.body ?? ""}`
  const plain = raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/\*\*([^*]+)\*\*/g, "$1")      /* 粗体标记 */
    .replace(/^\s{0,3}#{1,6}\s+/gm, " ")    /* 标题 */
    .replace(/^\s{0,3}>\s?/gm, " ")         /* 引用 */
    .replace(/^\s{0,3}[-*+]\s+/gm, " ")     /* 列表 */
    .replace(/\s+/g, " ")
    .trim()
  return plain.length > max ? `${plain.slice(0, max).trimEnd()}…` : plain
}
