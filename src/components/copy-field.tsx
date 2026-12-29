"use client";

import { useEffect, useRef, useState } from "react";

const labels = { idle: "Copy", done: "Copied", failed: "Press Ctrl+C" };

type Props = {
  value: string;
  /** What is being copied, for screen readers. */
  label: string;
  /** Shown instead of the full value, for example a shortened checksum. */
  display?: string;
  prompt?: boolean;
};

export function CopyField({ value, label, display, prompt }: Props) {
  const [state, setState] = useState<keyof typeof labels>("idle");
  const code = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      if (code.current) {
        code.current.textContent = value;
        getSelection()?.selectAllChildren(code.current);
      }
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };

  return (
    <div className="copy-field" data-state={state}>
      <p>
        {prompt && <span aria-hidden="true" className="select-none">$ </span>}
        <code ref={code} title={display ? value : undefined}>
          {display ?? value}
        </code>
      </p>
      <button type="button" onClick={copy} aria-label={`Copy ${label}`}>
        <span key={state} aria-hidden="true">{labels[state]}</span>
      </button>
      <span role="status" className="sr-only">
        {state === "done" ? `${label} copied` : state === "failed" ? "Copying was blocked. The text is selected." : ""}
      </span>
    </div>
  );
}
