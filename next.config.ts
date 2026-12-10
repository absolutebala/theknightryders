import type { NextConfig } from "next";

// Old WordPress URLs that Google still has indexed, mapped to their
// correct destination on the new site. Add more pairs here as they're
// found (e.g. via Search Console's 404 report) -- each becomes a
// permanent (301) redirect, which is the SEO-correct way to handle this
// rather than letting them hit the 404 page.
const oldUrlRedirects: { source: string; destination: string }[] = [
  {
    source: "/the-knight-ryders-ride-to-thally-hondacb350-group-bike-ride",
    destination: "/rides/ride-to-thalli-hosur",
  },
  {
    source: "/about-the-knight-ryders-club",
    destination: "/about",
  },
  {
    source: "/past-rides-theknightryders-honda-club",
    destination: "/rides/past",
  },
  {
    // Best guess -- the old site's generic "join a group ride" page has no
    // exact equivalent on the new site, so this points to the homepage.
    // Let me know if this should go somewhere more specific instead.
    source: "/group-ride-with-the-knight-ryders",
    destination: "/",
  },
  {
    source: "/kulu-kulu-ride-to-kotagiri-my-first-long-ride-with-the-knight-ryders",
    destination: "/rides/kulu-kulu-ride-to-kotagiri",
  },
  {
    source: "/canyon-drive-with-the-knight-ryders-29-31-october-2022",
    destination: "/rides/ride-to-great-canyon-gandikota",
  },
  {
    // Anniversary blog post, no direct equivalent on the new site --
    // pointing to the homepage. Let me know if there's a better target.
    source: "/celebrating-three-years-of-the-knight-ryders-club-a-journey-of-passion-and-adventure",
    destination: "/",
  },
  {
    // Old WordPress tag archive page -- redirecting to the closest
    // browsing equivalent.
    source: "/tag/honda-group-ride",
    destination: "/rides/past",
  },
];

// Bulk redirects for the old WordPress site (from Search Console's 404 report,
// Dec 2026): member pages, tag/category/blog/date archives, the forum, and old
// story posts. Individual story slugs have no exact equivalent, so they go to
// the closest section.
const oldStorySlugs = [
  "tips-for-motorcycle-riding-in-the-mountains",
  "celebrating-75th-independence-day-celebrations-with-75-cb350-bikes",
  "75th-independence-day-celebrations-at-don-bosco-school-vyasarpadi-on-7-august-2022",
  "75th-independence-day-celebration-with-75-honda-cb-350-bikers",
  "casino-royale-ride-goa-25-30-january-2023",
  "misty-ride-to-munnar",
  "sojourn-with-the-queen",
  "ride-experience-to-gods-own-country",
  "a-trip-to-thally-little-england-of-india-with-the-knight-ryders",
  "arjuna-arjuna-winter-ride-valparai",
  "mystic-trails-a-mesmerizing-motorcycle-ride-to-enchanting-kanthalloor",
  "kolli-hill-ride",
  "group-bike-ride-to-dhanushkodi-and-arichalmunai",
  "munnar-group-bike-ride-of-emotions",
  "ride-83-thekkady-diaries-rain-rides-a-forgotten-birthday",
  "a-trip-to-agumbe-the-cherrapunji-of-south-india",
  "chandragiri-fort-ride-march-1-2026",
  "best-bike-riding-boots",
  "what-it-takes-to-make-a-knight",
  "300000-km-of-passion-celebrating-manivannan-m-r-the-rider-who-redefined-limits",
];
const legacyWordPressRedirects: { source: string; destination: string }[] = [
  { source: "/user/:path*", destination: "/members-directory" },
  { source: "/tag/:path*", destination: "/rides/past" },
  { source: "/category/:path*", destination: "/rides/past" },
  { source: "/blog", destination: "/rides/past" },
  { source: "/blog/:path*", destination: "/rides/past" },
  { source: "/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})", destination: "/rides/past" },
  { source: "/:year(\\d{4})/:month(\\d{2})", destination: "/rides/past" },
  { source: "/forum", destination: "/members-directory" },
  { source: "/forum/:path*", destination: "/members-directory" },
  { source: "/default-user-group", destination: "/members-directory" },
  { source: "/user-photos", destination: "/media" },
  { source: "/founding-members", destination: "/about" },
  { source: "/core-members", destination: "/about" },
  { source: "/badge-page", destination: "/members-directory" },
  { source: "/upcoming-rides", destination: "/rides/upcoming" },
  { source: "/privacy-policy-2", destination: "/" },
  { source: "/consent-2", destination: "/" },
  { source: "/donation-to-ngo", destination: "/about" },
  { source: "/family-gatherings/:path*", destination: "/about" },
  ...["tree-planting-2023-may-25", "tree-planting-2023-may-15", "tree-planting-2023-june-27", "tree-planting-2023-august-17"].map((slug) => ({ source: `/${slug}`, destination: "/about" })),
  { source: "/:slug(oct-2023-quarterly-newsletter|july-2023-quarterly-newsletter)", destination: "/about" },
  ...oldStorySlugs.map((slug) => ({ source: `/${slug}`, destination: "/rides/past" })),
];

const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 31536000,
    formats: ["image/webp"],
    qualities: [72, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hnetzvknrnvscvlnqoct.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "www.theknightryders.com",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
  async redirects() {
    return [
      ...oldUrlRedirects.map((r) => ({ ...r, permanent: true })),
      ...legacyWordPressRedirects.map((r) => ({ ...r, permanent: true })),
      {
        // The old site nested every individual ride post under this path,
        // and the migration preserved WordPress slugs verbatim for these
        // -- so this single rule covers every old ride URL at once,
        // including ones we haven't found in Search Console yet.
        source: "/past-rides-theknightryders-honda-club/:slug",
        destination: "/rides/:slug",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        // Public URL stays /@handle; internally served by
        // app/profile/[handle]/page.tsx. Using a rewrite (rather than a
        // literal "@"-prefixed dynamic route) avoids a routing mismatch
        // where the App Router's dynamic segment matching didn't reliably
        // handle a literal "@" as the first character of a path segment.
        source: "/@:handle",
        destination: "/profile/:handle",
      },
    ];
  },
};

export default nextConfig;
