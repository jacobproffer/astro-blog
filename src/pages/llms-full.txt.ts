import type { APIContext } from "astro";
import { postMarkdown } from "@lib/markdown";
import { getPosts } from "@lib/posts";
import { site as siteConfig } from "../site.config";

/** Every post as Markdown in one file, newest first. */
export async function GET({ site }: APIContext) {
  const base = site ?? new URL(siteConfig.url);
  const posts = await Promise.all((await getPosts()).map((post) => postMarkdown(post, base)));
  const header = `# ${siteConfig.name}\n\n> ${siteConfig.description}\n`;
  return new Response([header, ...posts].join("\n---\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
