"use client";

import { useEffect, useState } from "react";
import { mirror, overall, type MirrorStatus } from "@/data/mirror";

type Report = { checked_at: string; mirrors: { mirror_host: string; mirror: { ok: boolean } }[] };
type Check = { state: "loading" | "live" | "recorded"; checkedAt: string; online: Set<string> | null };

const recorded: Check = { state: "recorded", checkedAt: mirror.checkedAt, online: null };
let request: Promise<Check> | undefined;

const check = () =>
  (request ??= fetch(mirror.statusUrl, { signal: AbortSignal.timeout(8000) })
    .then((res) => (res.ok ? (res.json() as Promise<Report>) : Promise.reject(new Error(String(res.status)))))
    .then((report): Check => ({
      state: "live",
      checkedAt: report.checked_at,
      online: new Set(report.mirrors.filter((m) => m.mirror.ok).map((m) => m.mirror_host)),
    }))
    .catch(() => recorded));

/** Recorded statuses first, then the ones from the mirror's own status check. */
export function useMirrorStatus() {
  const [result, setResult] = useState<Check>(mirror.live ? { ...recorded, state: "loading" } : recorded);

  useEffect(() => {
    if (!mirror.live) return;
    let mounted = true;
    check().then((next) => mounted && setResult(next));
    return () => {
      mounted = false;
    };
  }, []);

  const statuses = Object.fromEntries(
    mirror.entries.map((e): [string, MirrorStatus] => {
      if (!result.online || e.status === "planned") return [e.host, e.status];
      if (result.online.has(e.host)) return [e.host, "online"];
      return [e.host, e.sha256 ? "snapshot" : "offline"];
    }),
  );
  return { ...result, statuses, overall: overall(Object.values(statuses)) };
}
