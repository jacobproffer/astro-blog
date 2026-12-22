import { getListedPosts, postSection, sections, type Section } from "@lib/posts";
import { site } from "../site.config";

/** Every page of every section list, in Hugo's /section/posts/N/ shape. */
export async function sectionPages() {
  const posts = await getListedPosts();
  return sections.flatMap((section: Section) => {
    const inSection = posts.filter((post) => postSection(post) === section);
    const totalPages = Math.max(1, Math.ceil(inSection.length / site.postsPerPage));
    return Array.from({ length: totalPages }, (_, i) => ({
      section,
      page: i + 1,
      totalPages,
      posts: inSection.slice(i * site.postsPerPage, (i + 1) * site.postsPerPage),
    }));
  });
}
