import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    lastmod: z.coerce.date().optional(),
    description: z.string(),
    /** Social share image, served from /public. */
    images: z.array(z.string()).default([]),
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    series: z.array(z.string()).default([]),
    /** Path under src/assets, e.g. "/images/foo.jpg". */
    thumbnail: z.string().optional(),
    thumbnailAlt: z.string().default(""),
    aliases: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Part of a series that was never finished: still published at its URL,
     * but left out of the home page, section lists and feeds. Listed on /archive/. */
    archived: z.boolean().default(false),
  }),
});

export const collections = { posts };
