import type { APIContext, GetStaticPaths } from "astro";
import { postsFeed } from "@lib/feed";
import { getListedPosts, postSection, sections, sectionTitles, type Section } from "@lib/posts";
import { site } from "../../site.config";

/** Per-section feeds (/travel/index.xml, /japanese/index.xml), as Hugo had. */
export const getStaticPaths = (() =>
  sections.map((section) => ({ params: { section } }))) satisfies GetStaticPaths;

export async function GET(context: APIContext) {
  const section = context.params.section as Section;
  const posts = (await getListedPosts()).filter((post) => postSection(post) === section);
  return await postsFeed(context, posts, `${sectionTitles[section]} - ${site.name}`);
}
