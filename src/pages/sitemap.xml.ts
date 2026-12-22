import type { APIContext } from "astro";
import { sectionPages } from "@lib/paginate";
import { getPosts, getTerms, isTermIndexable, postUrl, taxonomies, type Taxonomy } from "@lib/posts";

/**
 * Sitemap at Hugo's original URL. Built from content so each post carries a
 * lastmod date and noindexed pages (thin tags, categories, 404) are left out.
 */
export async function GET({ site }: APIContext) {
  const posts = await getPosts();
  const latest = (list: typeof posts) =>
    list.reduce((max, p) => Math.max(max, (p.data.lastmod ?? p.data.date).valueOf()), 0);

  const entries: { path: string; lastmod?: number }[] = [{ path: "/", lastmod: latest(posts) }];

  for (const { section, page, posts: pagePosts } of await sectionPages()) {
    entries.push({
      path: page === 1 ? `/${section}/` : `/${section}/posts/${page}/`,
      lastmod: latest(pagePosts),
    });
  }

  for (const post of posts) {
    entries.push({ path: postUrl(post), lastmod: (post.data.lastmod ?? post.data.date).valueOf() });
  }

  entries.push({ path: "/archive/" });

  for (const taxonomy of Object.keys(taxonomies) as Taxonomy[]) {
    if (taxonomy === "categories") continue;
    entries.push({ path: `/${taxonomy}/` });
    for (const term of await getTerms(taxonomy)) {
      if (isTermIndexable(taxonomy, term)) {
        entries.push({ path: `/${taxonomy}/${term.slug}/`, lastmod: latest(term.posts) });
      }
    }
  }

  const urls = entries
    .map(({ path, lastmod }) => {
      const loc = new URL(path, site).toString();
      const mod = lastmod ? `<lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>` : "";
      return `<url><loc>${loc}</loc>${mod}</url>`;
    })
    .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
