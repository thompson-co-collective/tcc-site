import { access, readFile, rm, stat } from "node:fs/promises";
import { join } from "node:path";

const siteUrl = "https://thompsoncollective.co";
const outputDirectory = join(process.cwd(), "dist");
const sitemap = await readFile(join(outputDirectory, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const routeManifest = JSON.parse(
  await readFile(join(process.cwd(), ".seo-routes.json"), "utf8"),
);
const failures = [];

const sitemapRoutes = urls.map((url) => {
  const pathname = new URL(url).pathname;
  return pathname === "/" ? "/" : pathname.replace(/\/$/, "");
});
if (
  JSON.stringify([...sitemapRoutes].sort()) !==
  JSON.stringify([...routeManifest.indexableRoutes].sort())
) {
  failures.push("sitemap.xml routes do not match the indexable route manifest");
}

function verifySharedNavigation(route, html) {
  if ((html.match(/class="tcc-home site-header\b/g) || []).length !== 1 ||
      (html.match(/class="tcc-home site-footer"/g) || []).length !== 1 ||
      !html.includes('data-cta-label="lets_connect"') ||
      /calend[l]y|clarity[ _-]+call/i.test(html)) {
    failures.push(route + ": check shared navigation, footer and Connect flow");
  }
  if (/Talent (?:Maturity Audit|Attraction Scorecard)|images\.unsplash\.com|Sarah Mitchell|Michael Chen|Emily Rodriguez|href="\/(?:careers|join-the-bench|about#join-the-collective)"/i.test(html))
    failures.push(route + ": retired proof, assessment or hiring link");
  if (!html.includes('href="/about#founder"') || !html.includes('href="/contact"') || (route === "/about" && !html.includes('id="founder"')))
    failures.push(route + ": missing direct founder or contact destination");
  if (!["/404","/sitemap"].includes(route)) {
    const graphs = [...html.matchAll(/<script [^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
    if (!graphs.length || !html.includes("/#organization")) failures.push(route + ": missing initial entity graph");
    for (const [,graph] of graphs) JSON.parse(graph);
  }
  const forms = ["/partner", "/attraction-diagnostic", "/contact", "/capabilities", "/employer-brand", "/recruitment-marketing", "/technology-analytics", "/fractional"];
  if (forms.includes(route) && (html.match(/<form id="contact-form"/g) || []).length !== 1) {
    failures.push(route + ": missing or duplicate local inquiry form");
  }
}

for (const url of urls) {
  const parsed = new URL(url);
  const route = parsed.pathname === "/" ? "/" : parsed.pathname.replace(/\/$/, "");
  const file =
    route === "/"
      ? join(outputDirectory, "index.html")
      : join(outputDirectory, `${route.slice(1)}.html`);

  try {
    await access(file);
  } catch {
    failures.push(`${route}: missing prerendered HTML`);
    continue;
  }

  const html = await readFile(file, "utf8");
  verifySharedNavigation(route, html);
  const canonical = route === "/" ? `${siteUrl}/` : `${siteUrl}${route}`;
  if (!html.includes(`<link rel="canonical" href="${canonical}" />`)) {
    failures.push(`${route}: missing self-referencing canonical`);
  }
  if (!html.includes(`<meta property="og:url" content="${canonical}" />`)) {
    failures.push(`${route}: Open Graph URL does not match canonical`);
  }
  if (!html.includes('<meta name="robots" content="index,follow" />')) {
    failures.push(`${route}: sitemap URL is not indexable`);
  }
  if (!/<div id="root">\s*<div/.test(html)) {
    failures.push(`${route}: page body was not prerendered`);
  }
}

// Homepage media + AEO safeguards: catch broken metadata, duplicate preloads, and
// accidental loss of crawler-readable FAQ content before Cloudflare publishes.
const homeHtml = await readFile(join(outputDirectory, "index.html"), "utf8");
const homePicture = homeHtml.match(/<picture class="tcc-home-hero__picture"[^>]*>([\s\S]*?)<\/picture>/)?.[1] || "";
const pictureSrcsets = [...homePicture.matchAll(/srcSet="([^"]+)"|srcset="([^"]+)"/gi)]
  .map((match) => match[1] || match[2]);
const preloadTags = [...homeHtml.matchAll(/<link rel="preload" as="image"[^>]*>/g)];
const preloadSrcsets = preloadTags.map(([tag]) => tag.match(/imagesrcset="([^"]+)"/)?.[1]);
if (pictureSrcsets.length !== 2 ||
    JSON.stringify([...pictureSrcsets].sort()) !== JSON.stringify([...preloadSrcsets].sort()) ||
    !/fetchpriority="high"/i.test(homePicture) || !/loading="eager"/.test(homePicture) ||
    !/alt=""/.test(homePicture)) {
  failures.push("/: responsive hero picture, matched preloads, decorative alt or image priority missing");
}
if (!homeHtml.includes('id="home-hero-title"') ||
    !homeHtml.includes("Connect") || !homeHtml.includes('href="/contact"') ||
    !homeHtml.includes("Start the free Baseline") || !homeHtml.includes('href="/baseline"')) {
  failures.push("/: homepage headline or CTAs missing from prerendered HTML");
}
const heroUrls = new Set(pictureSrcsets.flatMap((srcset) =>
  srcset.split(",").map((candidate) => candidate.trim().split(" ")[0])));
for (const url of heroUrls) {
  try {
    const asset = await stat(join(outputDirectory, url.slice(1)));
    if (asset.size > 80000) failures.push(`/: hero image exceeds 80KB budget: ${url}`);
  } catch {
    failures.push(`/: missing responsive hero asset ${url}`);
  }
}

for (const [, path] of homeHtml.matchAll(/<img\b[^>]*?\ssrc="(\/assets\/home-v2\/[^"]+)"/g)) {
  try {
    await access(join(outputDirectory, path.slice(1)));
  } catch {
    failures.push(`/: missing homepage image ${path}`);
  }
}
if (homeHtml.includes("drive.google.com") || homeHtml.includes("docs.google.com") ||
    homeHtml.includes("Homepage review only")) {
  failures.push("/: private review links appeared in the public homepage");
}

const social = homeHtml.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
if (!social || !social.endsWith("/assets/tcc-home-hero-social-v1.jpg") ||
    !homeHtml.includes(`<meta name="twitter:image" content="${social}" />`) ||
    !homeHtml.includes('<meta property="og:image:width" content="1200" />') ||
    !homeHtml.includes('<meta property="og:image:height" content="630" />') ||
    !homeHtml.includes('<meta property="og:image:alt" content="')) {
  failures.push("/: homepage social image metadata missing or inconsistent");
}
for (const file of ["assets/tcc-home-hero-social-v1.jpg", "logo.png"]) {
  try {
    await access(join(outputDirectory, file));
  } catch {
    failures.push(`/: missing social/organization image ${file}`);
  }
}

try {
  const match = homeHtml.match(/<script[^>]*id="home-structured-data"[^>]*>([\s\S]*?)<\/script>/);
  const graph = JSON.parse(match?.[1] || "{}")["@graph"];
  const faq = graph.find((item) => item["@type"]?.includes("FAQPage"));
  const documentBody = homeHtml.replace(match[0], "");
  const answers = [...documentBody.matchAll(/<details\b[^>]*>[\s\S]*?<\/summary>([\s\S]*?)<\/details>/g)]
    .map(([, body]) => body.replace(/<[^>]+>/g, "").trim());
  const encode = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  if (!graph.some((item) => item["@type"] === "Organization") ||
      !graph.some((item) => item["@type"] === "WebSite") ||
      !graph.some((item) => item["@type"] === "ImageObject") ||
      !faq || faq.mainEntity.length !== 9 || answers.length !== faq.mainEntity.length ||
      !faq.mainEntity.every((item, i) => answers[i] === encode(item.acceptedAnswer.text))) {
    failures.push("/: prerendered entity graph or visible-on-expansion FAQ answers are incomplete");
  }
} catch {
  failures.push("/: structured data could not be parsed");
}
const innerHtml = await readFile(join(outputDirectory, "about.html"), "utf8");
if (innerHtml.includes("tcc-home-hero-social-v1.jpg") ||
    innerHtml.includes('imagesrcset="/assets/tcc-home-hero') ||
    innerHtml.includes('imagesrcset="/assets/home-v2/')) {
  failures.push("/about: homepage-specific image metadata/preload leaked into inner route");
}

const noindexRoutes = ["/sitemap"];
for (const route of noindexRoutes) {
  const html = await readFile(
    join(outputDirectory, `${route.slice(1)}.html`),
    "utf8",
  );
  verifySharedNavigation(route, html);
  if (!html.includes('<meta name="robots" content="noindex,follow" />')) {
    failures.push(`${route}: expected noindex,follow`);
  }
  if (sitemap.includes(`<loc>${siteUrl}${route}</loc>`)) {
    failures.push(`${route}: noindex page must not appear in sitemap`);
  }
}

const notFound = await readFile(join(outputDirectory, "404.html"), "utf8");
verifySharedNavigation("/404", notFound);
if (!notFound.includes('<meta name="robots" content="noindex,follow" />')) {
  failures.push("404.html: expected noindex,follow");
}
if (notFound.includes('rel="canonical"')) {
  failures.push("404.html: must not declare a canonical URL");
}

const redirects = await readFile(join(outputDirectory, "_redirects"), "utf8");
for (const redirect of [
  "/home / 301",
  "/blog /insights 301",
  "/scorecard /talent-attraction-baseline 301",
  "/baseline /talent-attraction-baseline 301",
  "/audit /talent-attraction-baseline 301",
  "/audit/ /talent-attraction-baseline 301",
  "/talent-maturity-audit /talent-attraction-baseline 301",
  "/talent-maturity-audit/ /talent-attraction-baseline 301",
  "/tag/featured /insights 301",
]) {
  if (!redirects.includes(redirect)) {
    failures.push(`_redirects: missing ${redirect}`);
  }
}

if (failures.length) {
  console.error("SEO build verification failed:\n- " + failures.join("\n- "));
  process.exit(1);
}

await rm(join(process.cwd(), ".seo-ssr"), { recursive: true, force: true });
await rm(join(process.cwd(), ".seo-routes.json"), { force: true });

console.log(
  `SEO build verified: ${urls.length} indexable routes, ${noindexRoutes.length} noindex routes, redirects, and 404 handling.`,
);
