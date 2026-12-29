import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content removal",
  description: "How to ask for a mirrored page on 0d4y.dev to be removed or deindexed.",
  alternates: { canonical: "/removal/" },
};

const request = "mailto:support@0d4y.dev?subject=Content%20removal%20request";

export default function RemovalPage() {
  return (
    <>
      <section className="sheet page">
        <h1 data-dial>Content removal</h1>
        <p className="intro">How to ask for a mirrored page to be removed or deindexed.</p>
      </section>
      <section className="sheet policy">
        <h2 data-lit>How to request removal</h2>
        <div>
          <p>If you own a mirrored page, or you are affected by it, email <a href={request}>support@0d4y.dev</a> with:</p>
          <ol>
            <li><strong>The page address:</strong> the mirrored URL on this domain and the original URL.</li>
            <li><strong>What you want:</strong> removal from the mirror, or deindexing, and why.</li>
            <li>
              <strong>Reason or authority:</strong> proof that you own or administer the original site, or the reason you are affected, such as
              personal data or a legal basis.
            </li>
            <li><strong>How to reach you</strong> about the request.</li>
          </ol>
          <p><a className="button" data-pull href={request}>Email a removal request</a></p>
        </div>
      </section>
      <section className="sheet policy">
        <h2 data-lit>What happens next</h2>
        <div>
          <p>Each request is reviewed. A page can be removed or excluded from the mirror after review. No response time is promised.</p>
        </div>
      </section>
      <section className="sheet policy">
        <h2 data-lit>Permanent changes happen at the source</h2>
        <div>
          <p>
            Mirrors copy what the original publishes and are not edited by hand. To change or remove content permanently, edit or remove the page
            on the original site: the mirror follows on its next sync. Questions about whether content is true or fair belong with the owner of
            the original site. See the <a href="/policies/#mirror-policy">mirror policy</a>.
          </p>
        </div>
      </section>
    </>
  );
}
