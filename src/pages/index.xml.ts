import type { APIContext } from "astro";
import { postsFeed } from "@lib/feed";
import { getListedPosts } from "@lib/posts";

/** Keeps Hugo's feed URL (/index.xml) so existing subscribers still work. */
export async function GET(context: APIContext) {
  return await postsFeed(context, await getListedPosts());
}
