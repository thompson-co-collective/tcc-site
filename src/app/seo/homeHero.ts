// Shared asset manifest: the homepage picture, responsive preload, and social metadata
// all reference the same versioned images. Update the version if art direction changes.
const assetRoot = "/assets/tcc-home-hero-strategy-v1";
export const HOME_HERO = {
  desktop: {
    media: "(min-width: 801px)",
    src: `${assetRoot}-1280.webp`,
    srcSet: `${assetRoot}-768.webp 768w, ${assetRoot}-1280.webp 1280w, ${assetRoot}-1672.webp 1672w`,
    width: 1672,
    height: 941,
  },
  mobile: {
    media: "(max-width: 800px)",
    srcSet: `${assetRoot}-mobile-480.webp 480w, ${assetRoot}-mobile-800.webp 800w, ${assetRoot}-mobile-1092.webp 1092w`,
    width: 1092,
    height: 941,
  },
  sizes: "100vw",
  primaryImage: `${assetRoot}-1672.webp`,
  socialImage: "/assets/tcc-home-hero-social-v1.jpg",
  imageDescription: "Cinematic editorial illustration of a thoughtful strategic conversation.",
} as const;
