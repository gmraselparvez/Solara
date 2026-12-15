/**
 * Cache tags shared by the website (which tags cached reads) and the dashboard
 * (which asks the website to revalidate them after a save).
 */
export const CACHE_TAGS = {
  settings: "cms:settings",
  page: (slug: string) => `cms:page:${slug}`,
  pages: "cms:pages",
  options: "cms:options",
  menu: "cms:menu",
  media: "cms:media",
  areas: "cms:areas",
} as const;

/** Every tag, for "refresh the whole site" after bulk changes. */
export const ALL_CONTENT_TAGS = [
  CACHE_TAGS.settings,
  CACHE_TAGS.pages,
  CACHE_TAGS.options,
  CACHE_TAGS.menu,
  CACHE_TAGS.media,
  CACHE_TAGS.areas,
];
