"use client";

import { useRef } from "react";
import { useEntrances } from "@/lib/motion";

/** Mounts again on every page, so the curtain opens and the entrances run each time. */
export default function Template({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEntrances(root);
  return (
    <div ref={root}>
      <div className="curtain" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <i key={i} style={{ "--i": Math.abs(i - 2.5) } as React.CSSProperties} />)}
      </div>
      {children}
    </div>
  );
}
