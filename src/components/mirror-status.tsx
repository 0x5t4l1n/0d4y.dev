"use client";

import Link from "next/link";
import { formatUtc } from "@/lib/format";
import { useMirrorStatus } from "@/lib/use-mirror-status";

export function MirrorBadge() {
  const { overall } = useMirrorStatus();
  return (
    <Link href="/mirror/" className="badge">
      <i aria-hidden="true" data-state={overall} />
      mirror: {overall}
    </Link>
  );
}

export function MirrorSummary() {
  const { state, checkedAt, statuses, overall } = useMirrorStatus();
  const list = Object.values(statuses).filter((s) => s !== "planned");
  const online = list.filter((s) => s === "online").length;
  const stored = list.filter((s) => s !== "offline").length;

  const text = {
    online: `All ${list.length} mirror hosts answered the last check.`,
    degraded: `${online} of ${list.length} mirror hosts answered the last check. Stored copies are available for ${stored}, and every link goes to whichever address works.`,
    offline: "No mirror host or stored copy is available right now. Use the original sites until it is fixed.",
  }[overall];

  return (
    <div className="summary">
      <p className="intro">{text}</p>
      <p role="status">
        {state === "loading" && "Loading the latest check."}
        {state === "live" && `Checked ${formatUtc(checkedAt)}.`}
        {state === "recorded" && `The live check could not be loaded, so this is the status recorded on ${formatUtc(checkedAt)}.`}
      </p>
    </div>
  );
}
