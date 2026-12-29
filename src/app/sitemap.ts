import type { MetadataRoute } from "next";
import { lastSync } from "@/data/mirror";
import { site } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/` },
    { url: `${site.url}/tools/` },
    { url: `${site.url}/mirror/`, lastModified: lastSync || undefined },
    { url: `${site.url}/policies/` },
    { url: `${site.url}/removal/` },
  ];
}
