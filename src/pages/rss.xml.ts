import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { descriptionOf, displayTitle, getPosts, postHref } from "../lib/posts";
import { site } from "../consts";

export const GET: APIRoute = async (context) => {
  const posts = await getPosts();
  return rss({
    title: site.name,
    description: site.description,
    site: context.site ?? `https://${site.domain}`,
    items: posts.map((post) => ({
      title: displayTitle(post),
      pubDate: post.data.pubDate,
      description: descriptionOf(post),
      link: postHref(post),
    })),
    customData: `<language>zh-CN</language>`,
  });
};
