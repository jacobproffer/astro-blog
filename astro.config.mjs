// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import imageRedirects from "./integrations/image-redirects.mjs";
import { site } from "./src/site.config";

// https://astro.build/config
export default defineConfig({
  site: site.url,
  // Hugo served every page as /path/ — keep those URLs.
  trailingSlash: "always",
  // The sitemap is built from content in src/pages/sitemap.xml.ts.
  integrations: [mdx(), imageRedirects()],
  // Old URLs from Hugo `aliases` front matter.
  redirects: {
    "/education/hiragana-progress/": "/japanese/hiragana-progress/",
    "/education/i-love-japanese/": "/japanese/i-love-japanese/",
    "/education/learning-hiragana/": "/japanese/learning-hiragana/",
    // Hugo's first-page pagination aliases.
    "/japanese/posts/1/": "/japanese/",
    "/travel/posts/1/": "/travel/",
  },
  image: {
    service: {
      entrypoint: "astro/assets/services/sharp",
    },
  },
  security: {
    checkOrigin: true,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
