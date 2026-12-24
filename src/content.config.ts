import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * 文章：src/content/posts/<slug>.md
 * 新增一篇文章 = 在这里放一个 .md 文件；slug（文件名去掉 .md）就是 URL：/posts/<slug>/（Astro 目录式输出）
 */
const posts = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string().optional(), // 不写标题时，列表里以日期代替
    pubDate: z.coerce.date(),
    description: z.string().optional(), // 不写时自动取正文前 140 字
    tags: z.array(z.string()).default([]),
    image: z.string().optional(), // 封面图路径（可选）
    draft: z.boolean().default(false), // true 时只在开发环境可见
  }),
});

/** 普通页面（目前只有 About）：src/content/pages/<name>.md */
const pages = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/pages" }),
  schema: z.object({
    title: z.string(),
    links: z
      .array(z.object({ label: z.string(), href: z.string() }))
      .default([]),
  }),
});

/** 行程 / 照片集：src/content/itinerary/<slug>.md → /itinerary/<slug>.html */
const itinerary = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/itinerary" }),
  schema: z.object({
    title: z.string(),
    location: z.string().optional(),
    year: z.number().optional(),
    /** 完整日期（可选）；标签列表页显示为 月/日/年，缺省时回退到 year */
    date: z.coerce.date().optional(),
    order: z.number().default(0),
    summary: z.string().optional(),
    tags: z.array(z.string()).default([]),
    gallery: z
      .array(z.object({ image: z.string(), alt: z.string().optional() }))
      .default([]),
  }),
});

export const collections = { posts, pages, itinerary };
