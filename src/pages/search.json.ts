// The search index: every post's and every photo series' words, plus a
// thumbnail, fetched once by the search box the first time it opens.
// `text` is what the matcher scans (lower-cased); `body` is the plain text
// shown when the match sits in the body rather than in the summary.
import { getImage } from "astro:assets"
import { getEntry } from "astro:content"
import { authorsOf, formatDate, photoOf, posts, projects } from "../lib/content"

/** Markdown/HTML stripped down to readable words. */
function plain(source?: string): string {
  if (!source) return ""
  return source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

const clip = (text: string, max: number) => (text.length > max ? text.slice(0, max) : text)

export async function GET() {
  const articleEntries = await Promise.all(
    posts.map(async (post) => {
      const { title, summary, slug, date, tags } = post.data
      const category = await getEntry(post.data.category)
      const authors = (await authorsOf(post)).map((author) => author.data.name)
      const cover = photoOf(post.data.cover)
      const text = plain(post.body)
      return {
        kind: "post" as const,
        href: `/posts/${slug}`,
        title,
        summary,
        body: clip(text, 900),
        category: category ? { name: category.data.name, slug: category.data.slug } : null,
        meta: `${formatDate(date)} · ${authors.join(" and ")}`,
        thumb: cover
          ? (await getImage({ ...cover, width: 144, height: 108, fit: "cover", format: "webp" })).src
          : null,
        text: [title, summary, category?.data.name ?? "", ...(tags ?? []), ...authors, text]
          .join(" ")
          .toLowerCase(),
      }
    })
  )

  const workEntries = await Promise.all(
    projects.map(async (project) => {
      const { title, summary, slug, year, location, services, gallery } = project.data
      const cover = photoOf(gallery[0])
      const text = plain(project.body)
      return {
        kind: "work" as const,
        href: `/itinerary/${slug}`,
        title,
        summary,
        body: clip(text, 900),
        category: { name: "Photos", slug: "work" },
        meta: `${year} · ${location}`,
        thumb: cover
          ? (await getImage({ ...cover, width: 144, height: 108, fit: "cover", format: "webp" })).src
          : null,
        text: [title, summary, location, ...(services ?? []), text].join(" ").toLowerCase(),
      }
    })
  )

  return new Response(JSON.stringify([...articleEntries, ...workEntries]), {
    headers: { "Content-Type": "application/json" },
  })
}
