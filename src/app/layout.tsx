import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { site } from "@/data/site";
import "./globals.css";

// Display and body faces are the ones on stalin.engineer and w4nn4d13.in. The mono is for commands, hosts and checksums only.
// All three are Latin subsets under the SIL Open Font License, kept here so a build does not depend on Google Fonts.
const display = localFont({ src: "../fonts/dela-gothic-one-latin.woff2", weight: "400", variable: "--font-dela" });
const body = localFont({ src: "../fonts/onest-latin.woff2", weight: "100 900", variable: "--font-onest" });
const mono = localFont({ src: "../fonts/jetbrains-mono-latin.woff2", weight: "100 800", variable: "--font-jetbrains" });

export const viewport: Viewport = { themeColor: "#101114" };

const image = { url: "/og.png", width: 1200, height: 630, alt: "The characters 0d4y in red enamel above their mirrored copy, with the line: Open tools, kept twice." };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_US", images: [image] },
  twitter: { card: "summary_large_image", images: [image] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
