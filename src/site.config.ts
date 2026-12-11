/**
 * Site-wide settings, carried over from the Hugo config.toml.
 */
export const site = {
  name: "Jacob Proffer",
  homeTitle: "Jacob Proffer - Travel Blogger, Japan Explorer, and Japanese Learner",
  description:
    "Travel stories from Japan, Iceland, Norway, and Romania, plus notes and tools for learning Japanese, by Jacob Proffer.",
  url: "https://jacobproffer.com",
  lang: "en-us",
  locale: "en_US",
  author: {
    name: "Jacob Proffer",
    url: "https://proffer.dev/",
  },
  googleAnalyticsId: "G-V3278SJ9PL",
  postsPerPage: 12,
  socialImage: {
    src: "/images/jacobproffer-og.jpg",
    alt: "Jacob Proffer",
  },
};

export interface NavLink {
  label: string;
  href: string;
}

/** Primary navigation (Hugo menu.main). */
export const navLinks: NavLink[] = [
  { label: "Japanese", href: "/japanese/" },
  { label: "Travel", href: "/travel/" },
];

/** Footer navigation (Hugo menu.internal). */
export const footerLinks: NavLink[] = [
  { label: "Tags", href: "/tags/" },
  { label: "Categories", href: "/categories/" },
  { label: "Series", href: "/series/" },
];

/** Series featured on the home page, with their cover images. */
export const featuredSeries: { name: string; image: string }[] = [
  { name: "Iceland", image: "/images/reykjadalur_valley.jpg" },
  { name: "Japan", image: "/images/japan_blog_04_social.jpg" },
  { name: "Japan 2022", image: "/images/tokyo-government-building.jpg" },
  { name: "Japan 2023", image: "/images/lake-ashi-ship.jpg" },
];
