export const site = {
  name: "0d4y.dev",
  url: "https://0d4y.dev",
  title: "0d4y.dev | Open-source security tools and mirror",
  description:
    "Open-source security tools with source, install commands and releases, plus read-only mirrors of the project sites with SHA-256 checksums.",
};

export const nav = [
  { label: "Tools", href: "/tools/" },
  { label: "Open Source", href: "/#open-source" },
  { label: "Mirror", href: "/mirror/" },
  { label: "Advisories", href: "https://advisory.w4nn4d13.in" },
  { label: "GitHub", href: "https://github.com/0x5t4l1n" },
];

export const ecosystem = [
  { label: "w4nn4d13.in", note: "Main site, VAPT", href: "https://w4nn4d13.in" },
  { label: "advisory.w4nn4d13.in", note: "Security advisories", href: "https://advisory.w4nn4d13.in" },
  { label: "blog.w4nn4d13.in", note: "Write-ups", href: "https://blog.w4nn4d13.in" },
];

export const contacts = ["support@0d4y.dev"];

/** Pages the existing mirror service publishes on the same domain. */
export const mirrorService = [
  { label: "Status report", text: "The last check of every mirror host and its original.", href: "https://0d4y.dev/status/" },
  { label: "How it works", text: "Architecture, sync schedule and guardrails.", href: "https://0d4y.dev/docs/" },
  { label: "Policies", text: "What gets mirrored, and what never does.", href: "https://0d4y.dev/policies/" },
  { label: "Content removal", text: "How to have a copy taken down.", href: "https://0d4y.dev/removal/" },
  { label: "RSS feed", text: "New mirrors as they are added.", href: "https://0d4y.dev/feed.xml" },
];
