import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Policies",
  description: "How the mirrors on 0d4y.dev work, what this site records, and how to report a problem.",
  alternates: { canonical: "/policies/" },
};

// The section ids are linked from security.txt and from other pages.
export default function PoliciesPage() {
  return (
    <>
      <section className="sheet page">
        <h1 data-dial>Policies</h1>
        <p className="intro">How the mirrors work, what this site records, and how to report a problem.</p>
      </section>
      <section id="mirror-policy" className="sheet policy">
        <h2 data-lit>Mirror policy</h2>
        <div>
          <p>
            Mirrors are automated, read-only snapshots of public sites. The upstream site stays authoritative: each mirrored page keeps the
            original&apos;s <code>rel=&quot;canonical&quot;</code> link, so search engines are pointed to the source. A mirror is refreshed from
            the original on a schedule, so a page changed or removed at the source is changed or removed here after the next sync.
          </p>
          <p>
            Mirrored content is not edited by hand. For the copies that open on this domain, a script changes the page&apos;s own addresses so its
            styles and links load. The checksums cover the snapshot from before that change. A mirrored page is a copy, not an endorsement: claims
            on it are not verified here and remain the responsibility of the original site.
          </p>
          <p>To ask for a page to be removed from a mirror, see <a href="/removal/">content removal</a>.</p>
        </div>
      </section>
      <section id="privacy" className="sheet policy">
        <h2 data-lit>Privacy and telemetry</h2>
        <div>
          <p>
            The pages of this site are static. They set no cookies, and load their fonts, styles and scripts from this same site. No
            advertising or analytics trackers are added. The site is hosted on GitHub Pages, which keeps standard server logs (for example IP
            address and browser type) under its own privacy statement.
          </p>
          <p>
            Mirrored pages are copies of the original&apos;s pages, so they can request the same third-party resources the original does, such as
            web fonts. The original&apos;s analytics beacon is removed from the copies.
          </p>
        </div>
      </section>
      <section id="disclosure" className="sheet policy">
        <h2 data-lit>Responsible disclosure and acceptable use</h2>
        <div>
          <p>
            The archive exists for archival and research purposes. If you find a security problem in this site or in how it mirrors, report it
            privately to <a href="mailto:support@0d4y.dev?subject=Security%20report">support@0d4y.dev</a> and do not publish details before it
            is fixed. The same contact is listed in <a href="/.well-known/security.txt">security.txt</a>.
          </p>
          <p>Problems in an original site&apos;s own content or software are out of scope here and should be reported to that site&apos;s owner.</p>
        </div>
      </section>
    </>
  );
}
