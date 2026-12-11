import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { postUrl, type Post } from "@lib/posts";
import { site } from "../site.config";

/** RSS feed for a list of posts (newest first). */
export function postsFeed(context: APIContext, posts: Post[], title = site.name) {
  return rss({
    title,
    description: site.description,
    site: context.site ?? site.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: postUrl(post),
      categories: post.data.tags,
    })),
  });
}
