"use client";

import { useState } from "react";
import { mirror, mirrorUrl, type MirrorEntry, type MirrorStatus } from "@/data/mirror";
import { formatUtc } from "@/lib/format";
import { useFlipFilter } from "@/lib/use-flip-filter";
import { useMirrorStatus } from "@/lib/use-mirror-status";
import { CopyField } from "./copy-field";
import { FilterPills } from "./filter-pills";
import { Roll } from "./roll";

const groups = { All: null, "Project sites": "site", "CVE write-ups": "cve" } as const;
type Group = keyof typeof groups;

const statusText: Record<MirrorStatus, string> = { online: "Online", snapshot: "Snapshot only", offline: "Offline", planned: "Planned" };

type RowProps = { entry: MirrorEntry; status: MirrorStatus; open: boolean; hidden: boolean; onToggle: () => void };

function Row({ entry, status, open, hidden, onToggle }: RowProps) {
  const url = mirrorUrl(entry, status);
  return (
    <li hidden={hidden} data-open={open}>
      <h3>
        <button type="button" className="row" aria-expanded={open} aria-controls={`${entry.name}-more`} onClick={onToggle}>
          <strong>{entry.name}</strong>
          <span className="font-mono">{entry.upstream}</span>
          <span className="grade" data-state={status}>{statusText[status]}</span>
          <span className="cross" aria-hidden="true" />
        </button>
      </h3>
      <div id={`${entry.name}-more`} className="more">
        <div>
          <p>{entry.description}</p>
          {status !== "planned" && <CopyField value={url} label={`${entry.name} mirror URL`} />}
          {entry.sha256 && <CopyField value={entry.sha256} label={`${entry.name} SHA-256 checksum`} />}
          <p className="refs">
            {entry.syncedAt && (
              <span>
                Updated <time dateTime={entry.syncedAt}>{formatUtc(entry.syncedAt)}</time>
              </span>
            )}
            {(status === "online" || status === "snapshot") && (
              <a href={url}>
                <Roll>Open copy</Roll>
                <span className="sr-only"> of {entry.upstream}</span>
              </a>
            )}
            <a href={`https://${entry.upstream}/`}>
              <Roll>Open original</Roll>
              <span className="sr-only">: {entry.upstream}</span>
            </a>
          </p>
        </div>
      </div>
    </li>
  );
}

export function MirrorIndex() {
  const { filter, choose, list } = useFlipFilter<Group>("All");
  const [open, setOpen] = useState<string | null>(mirror.entries[0]?.name ?? null);
  const { statuses } = useMirrorStatus();
  const matches = (entry: MirrorEntry) => !groups[filter] || entry.group === groups[filter];
  const count = mirror.entries.filter(matches).length;

  return (
    <>
      <FilterPills label="Filter mirrors" options={Object.keys(groups) as Group[]} value={filter} onChange={choose} />
      <p role="status" className="note">
        {count > 0 ? `${count} of ${mirror.entries.length} listed.` : "No mirrors in this group. Add one to src/data/mirror.json."}
      </p>
      <ul ref={list} className="rows">
        {mirror.entries.map((entry) => (
          <Row
            key={entry.host}
            entry={entry}
            status={statuses[entry.host]}
            open={open === entry.name}
            hidden={!matches(entry)}
            onToggle={() => setOpen(open === entry.name ? null : entry.name)}
          />
        ))}
      </ul>
    </>
  );
}
