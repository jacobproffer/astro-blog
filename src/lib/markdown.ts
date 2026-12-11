import { getImage as optimizeImage } from "astro:assets";
import { getImage } from "@lib/images";
import { formatDate, postUrl, type Post } from "@lib/posts";

/**
 * Plain Markdown version of a post for AI tools and /llms-full.txt.
 * MDX components become standard Markdown: <Figure> → an image (a 1200px WebP
 * Astro also generates), <ImageGrid> wrappers are dropped and
 * <span lang="ja"> keeps just its text.
 */
export async function postMarkdown(post: Post, site: URL): Promise<string> {
  const abs = (path: string) => new URL(path, site).toString();
  let body = post.body ?? "";

  const figures = [...body.matchAll(/<Figure\b[^>]*?src="([^"]+)"[^>]*?alt="([^"]*)"[^>]*\/>/g)];
  for (const [tag, src, alt] of figures) {
    const image = await optimizeImage({ src: getImage(src), width: 1200, format: "webp" });
    body = body.replace(tag, `![${alt.replace(/&quot;/g, '"')}](${abs(image.src)})`);
  }

  body = body
    .replace(/<\/?ImageGrid>\n?/g, "")
    .replace(/<span lang="ja">(.*?)<\/span>/g, "$1")
    .replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${abs(path)})`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const { title, description, date, tags, series } = post.data;
  const meta = [
    `- URL: ${abs(postUrl(post))}`,
    `- Published: ${formatDate(date)}`,
    series.length ? `- Series: ${series.join(", ")}` : "",
    tags.length ? `- Tags: ${tags.join(", ")}` : "",
  ].filter(Boolean);

  return `# ${title}\n\n> ${description}\n\n${meta.join("\n")}\n\n${body}\n`;
}

export const markdownUrl = (post: Post) => `/${post.id}.md`;
