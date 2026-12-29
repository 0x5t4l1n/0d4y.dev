import Link from "next/link";

export default function NotFound() {
  return (
    <section className="sheet page">
      <h1 data-dial>No copy here</h1>
      <p className="intro">Nothing is published at this address. If you followed a mirror link, the index lists every copy that exists.</p>
      <Link href="/mirror/" className="button" data-pull>Open the mirror index</Link>
    </section>
  );
}
