import type { APIContext } from "astro";
import { markdownUrl } from "@lib/markdown";
import { getArchivedPosts, getListedPosts, postSection, sections, sectionDescriptions, sectionTitles } from "@lib/posts";
import { site as siteConfig } from "../site.config";

/** Index of the site for AI tools (https://llmstxt.org). */
export async function GET({ site }: APIContext) {
  const base = site ?? new URL(siteConfig.url);
  const abs = (path: string) => new URL(path, base).toString();
  const posts = await getListedPosts();
  const archived = await getArchivedPosts();

  const lines = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "A personal blog written since 2017: first-person trip reports (Japan 2017–2024, Iceland 2018 and 2024, Norway 2018, Romania 2019) and notes from learning Japanese. Each link below is a Markdown copy of the post; the HTML version is the same URL without `.md`, with a trailing slash.",
  ];

  for (const section of sections) {
    lines.push("", `## ${sectionTitles[section]}`, "", sectionDescriptions[section], "");
    for (const post of posts.filter((p) => postSection(p) === section)) {
      lines.push(`- [${post.data.title}](${abs(markdownUrl(post))}): ${post.data.description}`);
    }
  }

  if (archived.length > 0) {
    lines.push("", "## Archive", "", "Posts from trip series that were never finished.", "");
    for (const post of archived) {
      lines.push(`- [${post.data.title}](${abs(markdownUrl(post))}): ${post.data.description}`);
    }
  }

  lines.push(
    "",
    "## Optional",
    "",
    `- [All posts in one file](${abs("/llms-full.txt")}): every post above as Markdown, newest first`,
    `- [RSS feed](${abs("/index.xml")}): full post content`,
    `- [About the author](${siteConfig.author.url}): Jacob Proffer's portfolio`,
    "",
  );

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
