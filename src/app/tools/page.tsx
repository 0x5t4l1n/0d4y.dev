import type { Metadata } from "next";
import { ToolCatalog } from "@/components/tool-catalog";

export const metadata: Metadata = {
  title: "Tools",
  description: "Open-source security tools and utilities with their latest release, licence, language and a copyable install command.",
  alternates: { canonical: "/tools/" },
};

export default function ToolsPage() {
  return (
    <section className="sheet page">
      <h1 data-dial>Tools</h1>
      <p className="intro">Every project here is public. Copy the command to install it, or read the source first.</p>
      <h2 className="sr-only">Projects</h2>
      <ToolCatalog />
    </section>
  );
}
