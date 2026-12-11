import type { ImageMetadata } from "astro";

/**
 * Every image under src/assets/images, keyed the way posts reference them
 * ("/images/foo.jpg"), so front matter and <Figure src="..."> can keep using
 * plain paths while Astro still optimizes the files.
 */
const modules = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/images/**/*.{jpg,jpeg,png,webp,gif,avif}",
  { eager: true },
);

const images = new Map(
  Object.entries(modules).map(([path, mod]) => [path.replace("/src/assets", ""), mod.default]),
);

export const DEFAULT_THUMBNAIL = "/images/background.jpg";

export function getImage(path: string = DEFAULT_THUMBNAIL): ImageMetadata {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const image = images.get(normalized);
  if (!image) {
    throw new Error(`Image not found: "${path}". Add it to src/assets${normalized}.`);
  }
  return image;
}
