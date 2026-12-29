import { mirror, snapshotUrl } from "./mirror";

/** What the mirror does, one step per character of the name. Source: docs/ARCHITECTURE.md in 0d4y-mirror. */
export const steps = [
  {
    glyph: "0",
    name: "Crawl",
    text: "Every six hours a job reads the sitemap of each project site and fetches its pages.",
    link: { label: "See the registry", href: "https://github.com/0x5t4l1n/0d4y-mirror/blob/main/config/mirrors.json" },
  },
  {
    glyph: "d",
    name: "Hash",
    text: "Every file gets a SHA-256, and each copy publishes the full list.",
    link: { label: "Check a checksum", href: "/mirror/#verify" },
  },
  {
    glyph: "4",
    name: "Store",
    text: "The files are kept read-only. A sync that lost over a tenth of its pages is not published.",
    link: { label: "Open a stored copy", href: snapshotUrl(mirror.entries[0]) },
  },
  {
    glyph: "y",
    name: "Point back",
    text: "Each copy names its original, so readers and search engines know which one came first.",
    link: { label: "Read the policies", href: "https://0d4y.dev/policies/" },
  },
];
