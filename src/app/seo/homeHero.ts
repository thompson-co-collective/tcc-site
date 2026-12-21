// Shared asset manifest: the homepage picture, responsive preload, and social metadata
// all reference the same versioned images. Update the version if art direction changes.
const assetRoot = "/assets/home-v2/conversation";
const sources = [400, 600, 740].map(width => `${assetRoot}-${width}.webp ${width}w`).join(", ");
const dimensions = { srcSet: sources, width: 740, height: 858 };

export const HOME_HERO = {
  desktop: { ...dimensions, media: "(min-width: 801px)", src: `${assetRoot}-740.webp` },
  mobile: { ...dimensions, media: "(max-width: 800px)" },
  sizes: "(max-width: 800px) 100vw, (min-width: 1900px) 840px, 44vw",
  primaryImage: `${assetRoot}-740.webp`,
  socialImage: "/assets/tcc-home-hero-social-v1.jpg",
  imageDescription: "Cinematic editorial illustration of a thoughtful strategic conversation.",
} as const;

