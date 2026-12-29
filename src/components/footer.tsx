"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { contacts, ecosystem, site } from "@/data/site";
import { gsap, MOTION, useGSAP } from "@/lib/motion";
import { Roll } from "./roll";

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        gsap.from(".sign span", {
          yPercent: 115,
          rotation: 9,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ".sign", start: "top bottom", end: "bottom bottom", scrub: 0.5 },
        });
      });
    },
    { scope: root, dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <footer ref={root} className="foot">
      <div className="foot-grid">
        <address>
          {contacts.map((email) => (
            <a key={email} href={`mailto:${email}`}>{email}</a>
          ))}
        </address>
        <ul>
          {ecosystem.map(({ label, note, href }) => (
            <li key={href}>
              <a href={href}><Roll>{label}</Roll></a> <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="sign" aria-hidden="true">
        {[...site.name].map((letter, i) => <span key={i}>{letter}</span>)}
      </p>
    </footer>
  );
}
