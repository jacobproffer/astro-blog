import type { APIContext, GetStaticPaths } from "astro";
import { postMarkdown } from "@lib/markdown";
import { getPosts, postSection, postSlug, type Post } from "@lib/posts";
import { site as siteConfig } from "../../site.config";

/** Markdown copy of each post, e.g. /travel/japan-blog-04.md */
export const getStaticPaths = (async () =>
  (await getPosts()).map((post) => ({
    params: { section: postSection(post), slug: postSlug(post) },
    props: { post },
  }))) satisfies GetStaticPaths;

export async function GET({ props, site }: APIContext<{ post: Post }>) {
  const markdown = await postMarkdown(props.post, site ?? new URL(siteConfig.url));
  return new Response(markdown, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
