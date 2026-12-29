import type { Metadata } from "next";
import { CopyField } from "@/components/copy-field";
import { MirrorIndex } from "@/components/mirror-index";
import { MirrorSummary } from "@/components/mirror-status";
import { mirror, verifyCommand } from "@/data/mirror";
import { mirrorService } from "@/data/site";

export const metadata: Metadata = {
  title: "Mirror",
  description: "Index of the read-only mirrors on 0d4y.dev: source, mirror URL, last update, status and SHA-256 checksum for each one.",
  alternates: { canonical: "/mirror/" },
};

export default function MirrorPage() {
  const example = mirror.entries[0];
  return (
    <>
      <section className="sheet page">
        <h1 data-dial>Mirror</h1>
        <MirrorSummary />
        <h2 className="sr-only">Mirrored sites</h2>
        <MirrorIndex />
      </section>
      {example && (
        <section id="verify" className="sheet verify">
          <h2 data-dial>Check a checksum</h2>
          <p className="intro">Each copy publishes the SHA-256 of every file. Its checksum is the hash of that list.</p>
          <p>
            This command recomputes it for {example.name}. If a sync ran after the time shown in the index, the value will be newer than
            the one listed.
          </p>
          <CopyField value={verifyCommand(example)} label="verification command" prompt />
        </section>
      )}
      <section className="sheet service">
        <h2 data-dial>The service</h2>
        <ul className="bolts">
          {mirrorService.map(({ label, text, href }) => (
            <li key={href} data-slide>
              <a className="bolt" href={href}><strong>{label}</strong><span>{text}</span></a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
