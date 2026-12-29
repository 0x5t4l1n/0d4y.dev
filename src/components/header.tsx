"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/data/site";
import { gsap, MOTION, ScrollTrigger, travel, useGSAP } from "@/lib/motion";
import { MirrorBadge } from "./mirror-status";
import { Roll } from "./roll";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const slide = gsap.quickTo(root.current, "yPercent", { duration: 0.4, ease: "power3" });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => slide(self.direction === 1 && self.scroll() > 200 && !root.current?.contains(document.activeElement) ? -110 : 0),
        });
      });
      gsap.to(".meter", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
    },
    { scope: root, dependencies: [pathname], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (open && matchMedia(MOTION).matches) gsap.from(".menu li", { yPercent: 100, opacity: 0, duration: 0.6, ease: "expo.out", stagger: 0.05 });
    },
    { scope: root, dependencies: [open] },
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  /** Links to a place on this page glide there, past any pinned scene. */
  const follow = (event: React.MouseEvent, href: string) => {
    setOpen(false);
    const target = href.startsWith("/#") && pathname === "/" && document.getElementById(href.slice(2));
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    history.pushState(null, "", href);
    travel(target);
  };

  const items = nav.map(({ label, href }) => (
    <li key={href}>
      <Link href={href} onClick={(event) => follow(event, href)} aria-current={pathname === href ? "page" : undefined}>
        <Roll>{label}</Roll>
      </Link>
    </li>
  ));

  return (
    <header ref={root} className="top" onFocus={() => gsap.to(root.current, { yPercent: 0, duration: 0.2 })}>
      <a className="skip" href="#main">Skip to content</a>
      <Link href="/" className="brand" onClick={() => setOpen(false)}>0d4y.dev</Link>
      <nav className="links" aria-label="Main">
        <ul>{items}</ul>
      </nav>
      <MirrorBadge />
      <button ref={toggle} type="button" className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="menu" className="menu" aria-label="Menu" hidden={!open}>
        <ul>{items}</ul>
      </nav>
      <span className="meter" aria-hidden="true" />
    </header>
  );
}
