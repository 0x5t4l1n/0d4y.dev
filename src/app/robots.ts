import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export const dynamic = "force-static";

// Mirrored pages point search engines at their originals, so neither form of the copies is crawled.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/_snapshots/", "/copies/"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
