import type { Metadata } from "next";
import { Home } from "@/components/home";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "application/rss+xml": "https://0d4y.dev/feed.xml" } },
};

export default function Page() {
  return <Home />;
}
