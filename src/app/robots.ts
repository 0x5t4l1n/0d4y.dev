import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export const dynamic = "force-static";

// The /_snapshots/ rule repeats the one the mirror already publishes on this domain.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/_snapshots/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
