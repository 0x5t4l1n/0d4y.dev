import data from "./mirror.json";

/**
 * online: the mirror hostname answers. snapshot: the hostname does not answer, but the stored copy opens
 * from `copyBase`. offline: neither works. planned: listed only.
 */
export type MirrorStatus = "online" | "snapshot" | "offline" | "planned";

export type MirrorEntry = {
  name: string;
  description: string;
  group: "site" | "cve";
  host: string;
  upstream: string;
  status: MirrorStatus;
  syncedAt: string | null;
  sha256: string | null;
  pages: number | null;
};

type MirrorConfig = {
  /** true: the browser replaces the recorded statuses with the ones at `statusUrl`. false: only this file counts. */
  live: boolean;
  /** The files exactly as crawled. The checksums cover these. */
  snapshotBase: string;
  /** The same pages with their addresses changed so they open in a browser. */
  copyBase: string;
  statusUrl: string;
  checkedAt: string;
  entries: MirrorEntry[];
};

/** All mirror content lives in mirror.json: edit it by hand or run `npm run mirror:sync`. */
export const mirror = data as MirrorConfig;

export type Overall = "online" | "degraded" | "offline";

export const overall = (statuses: MirrorStatus[]): Overall => {
  const active = statuses.filter((s) => s !== "planned");
  if (active.length > 0 && active.every((s) => s === "online")) return "online";
  return active.some((s) => s === "online" || s === "snapshot") ? "degraded" : "offline";
};

export const copyUrl = (entry: MirrorEntry) => `${mirror.copyBase}/${entry.host}/`;
export const manifestUrl = (entry: MirrorEntry) => `${mirror.snapshotBase}/${entry.host}/mirror-manifest.json`;

/** The address that works right now. */
export const mirrorUrl = (entry: MirrorEntry, status: MirrorStatus) =>
  status === "online" ? `https://${entry.host}/` : copyUrl(entry);

export const verifyCommand = (entry: MirrorEntry) =>
  `curl -s ${manifestUrl(entry)} | jq -rj '[.files|to_entries[]|"\\(.key) \\(.value)"]|join("\\n")' | sha256sum`;

export const lastSync = mirror.entries.reduce((latest, e) => (e.syncedAt && e.syncedAt > latest ? e.syncedAt : latest), "");
