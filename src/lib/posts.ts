import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"posts">;

export const sections = ["japanese", "travel"] as const;
export type Section = (typeof sections)[number];

export const sectionTitles: Record<Section, string> = {
  japanese: "Japanese",
  travel: "Travel",
};

export const sectionDescriptions: Record<Section, string> = {
  japanese:
    "Notes from years of learning Japanese: hiragana and kanji, grammar points like もう and まだ, study tools, and progress reports.",
  travel:
    "Trip reports from Japan, Iceland, and Norway: city walks, hikes, waterfalls, food, and practical travel details.",
};

/** Published posts, newest first (Hugo's default ordering). */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Published posts that aren't archived: what the home page, section lists and feeds show. */
export async function getListedPosts(): Promise<Post[]> {
  return (await getPosts()).filter((post) => !post.data.archived);
}

/** Archived posts (from unfinished series), newest first. */
export async function getArchivedPosts(): Promise<Post[]> {
  return (await getPosts()).filter((post) => post.data.archived);
}

/** The most specific series a post belongs to ("Japan 2019" over "Japan"). */
export const postSeries = (post: Post) => post.data.series.at(-1);

export const postSection = (post: Post) => post.id.split("/")[0];
export const postSlug = (post: Post) => post.id.split("/").slice(1).join("/");
export const postUrl = (post: Post) => `/${post.id}/`;

/** Same as Hugo's urlize for the simple terms this blog uses. */
export const urlize = (term: string) =>
  term
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");

export const taxonomies = {
  tags: "Tags",
  categories: "Categories",
  series: "Series",
} as const;
export type Taxonomy = keyof typeof taxonomies;

export interface Term {
  slug: string;
  title: string;
  posts: Post[];
}

/**
 * Group posts by taxonomy term. Terms that differ only by case
 * (e.g. "Japanese" and "japanese") share one page, as in Hugo.
 */
export async function getTerms(taxonomy: Taxonomy): Promise<Term[]> {
  const terms = new Map<string, Term>();
  for (const post of await getPosts()) {
    for (const name of post.data[taxonomy]) {
      const slug = urlize(name);
      const term = terms.get(slug) ?? { slug, title: name, posts: [] };
      // Prefer the capitalised spelling for the display title.
      if (term.title === term.title.toLowerCase() && name !== name.toLowerCase()) {
        term.title = name;
      }
      if (!term.posts.includes(post)) term.posts.push(post);
      terms.set(slug, term);
    }
  }
  return [...terms.values()]
    .map((term) => ({ ...term, title: termTitle(term.title) }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

/**
 * Term pages worth indexing. Categories mostly repeat the Japanese/Travel
 * sections, and tags with only a post or two are thin, so both stay out of
 * search results (the pages still exist for visitors).
 */
export const MIN_INDEXED_TERM_POSTS = 3;
export const isTermIndexable = (taxonomy: Taxonomy, term: Term) =>
  taxonomy !== "categories" && term.posts.length >= MIN_INDEXED_TERM_POSTS;

/** Title-case a term for display ("japan" → "Japan"). */
export const termTitle = (title: string) => title.replace(/\b\p{L}/gu, (c) => c.toUpperCase());

/**
 * Approximates Hugo's default related-content index: older posts ranked by
 * how many tags they share with this one.
 */
export function getRelated(post: Post, posts: Post[], limit = 4): Post[] {
  const tags = new Set(post.data.tags.map((t) => t.toLowerCase()));
  return posts
    .filter((p) => p.id !== post.id && p.data.date <= post.data.date)
    .map((p) => ({
      post: p,
      score: p.data.tags.filter((t) => tags.has(t.toLowerCase())).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.post.data.date.valueOf() - a.post.data.date.valueOf())
    .slice(0, limit)
    .map(({ post }) => post);
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
