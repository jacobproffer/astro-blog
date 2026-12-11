/**
 * `sizes` values matching the rendered layout, so browsers pick the smallest
 * file that still looks sharp. Column widths come from the post content grid
 * (12 columns; 4/10 at ≥1440px, 3/11 at ≥1260px, 2/12 at ≥767px, full below).
 */

/** A single image in the post text column. */
export const postImageSizes =
  "(max-width: 766px) calc(100vw - 48px), (max-width: 1259px) 83vw, (max-width: 1439px) 800px, 600px";

/** One image in a two-column ImageGrid (spans the full 1200px post width). */
export const gridImageSizes =
  "(max-width: 766px) calc(100vw - 48px), (max-width: 1259px) 48vw, 590px";

/** Formats for every <Picture>: AVIF first, WebP for browsers without it. */
export const pictureFormats = { formats: ["avif"], fallbackFormat: "webp" } as const;
