#!/usr/bin/env node
// Refreshes src/data/mirror.json from the 0d4y-mirror registry, its snapshot manifests and its status check.
// MIRROR_SNAPSHOTS points at a folder of freshly crawled snapshots. The publish workflow sets it, because the checksums on the page
// must belong to the copies published with it, not to the ones that are live while it builds.
// Top-level settings in mirror.json are kept. Read-only towards the mirror: it only sends GET requests.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const FILE = new URL("../src/data/mirror.json", import.meta.url);
const REGISTRY = "https://raw.githubusercontent.com/0x5t4l1n/0d4y-mirror/main/config/mirrors.json";

const getJson = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
};

const readManifest = async (host) =>
  process.env.MIRROR_SNAPSHOTS
    ? JSON.parse(await readFile(join(process.env.MIRROR_SNAPSHOTS, host, "mirror-manifest.json"), "utf8"))
    : getJson(`${config.snapshotBase}/${host}/mirror-manifest.json`);

const config = JSON.parse(await readFile(FILE, "utf8"));
const [registry, report] = await Promise.all([getJson(REGISTRY), getJson(config.statusUrl)]);
const answered = new Map(report.mirrors.map((m) => [m.mirror_host, m.mirror.ok]));

const entries = await Promise.all(
  registry.mirrors.map(async (m) => {
    const manifest = await readManifest(m.mirror_host).catch((error) => {
      console.warn(`no manifest for ${m.mirror_host}: ${error.message}`);
      return null;
    });
    const status =
      m.status === "planned" ? "planned" : answered.get(m.mirror_host) ? "online" : manifest ? "snapshot" : "offline";
    return {
      name: m.name,
      description: m.description,
      group: m.name.startsWith("cve-") ? "cve" : "site",
      host: m.mirror_host,
      upstream: m.upstream_host,
      status,
      syncedAt: manifest?.synced_at ?? null,
      sha256: manifest?.content_sha256 ?? null,
      pages: manifest?.stats.pages ?? null,
    };
  }),
);

await writeFile(FILE, `${JSON.stringify({ ...config, checkedAt: report.checked_at, entries }, null, 2)}\n`);
const counts = Object.groupBy(entries, (e) => e.status);
console.log(Object.entries(counts).map(([status, list]) => `${status}: ${list.length}`).join(", "));
