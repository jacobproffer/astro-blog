/**
 * Shared class lists for patterns that were SCSS mixins/modifiers in the
 * Hugo theme (.nav-item, .button). Kept as strings so Tailwind can see them.
 */

/** Link with an animated underline that grows on hover / current page. */
export const navItem =
  "relative block text-14 tracking-[.2rem] text-gray transition-[color,outline] before:absolute before:left-0 before:h-0.5 before:w-[1ch] before:bg-white before:transition-[width] before:content-[''] hover:text-orange hover:before:w-full hover:before:bg-orange aria-[current=page]:text-white aria-[current=page]:before:w-full aria-[current=page]:before:bg-orange";

/** Underline sits on the header border. */
export const navItemPrimary = "before:-bottom-[9px] max-mobile:before:bottom-0";

/** Underline sits on the footer border. */
export const navItemFooter = "before:-top-[22px] max-mobile:before:top-0";

/** Pill-shaped outline button. */
export const button =
  "cursor-pointer rounded-full border-2 border-white bg-transparent p-4 text-center text-white transition-colors hover:border-orange hover:bg-orange hover:text-black aria-expanded:border-orange aria-expanded:bg-orange aria-expanded:text-black";
