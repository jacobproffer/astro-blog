import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { loadRenderers } from "astro:container";
import { render } from "astro:content";
import { getContainerRenderer } from "@astrojs/mdx/container-renderer";
import Figure from "@components/mdx/Figure.astro";
import ImageGrid from "@components/mdx/ImageGrid.astro";
import { postUrl, type Post } from "@lib/posts";
import { site as siteConfig } from "../site.config";

/** Renders a post's MDX body to HTML, with image URLs made absolute for feed readers. */
async function postHtml(container: AstroContainer, post: Post, base: URL) {
  const { Content } = await render(post);
  const html = await container.renderToString(Content, {
    props: { components: { Figure, ImageGrid } },
  });
  return html
    .replace(/\b(src|href)="\/(?!\/)/g, `$1="${base.origin}/`)
    .replace(/srcset="([^"]+)"/g, (_, set: string) =>
      `srcset="${set.replace(/(^|,\s*)\/(?!\/)/g, `$1${base.origin}/`)}"`,
    )
    .replace(/\s+class="[^"]*"/g, "");
}

/** RSS feed for a list of posts (newest first), with full post content. */
export async function postsFeed(context: APIContext, posts: Post[], title = siteConfig.name) {
  const base = context.site ?? new URL(siteConfig.url);
  const container = await AstroContainer.create({
    renderers: await loadRenderers([getContainerRenderer()]),
  });

  return rss({
    title,
    description: siteConfig.description,
    site: base,
    items: await Promise.all(
      posts.map(async (post) => ({
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: postUrl(post),
        categories: post.data.tags,
        content: await postHtml(container, post, base),
      })),
    ),
  });
}
