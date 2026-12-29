"use client";

import { useSyncExternalStore } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { supportsLive } from "./supports-live";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, SplitText, Flip);
gsap.config({ nullTargetWarn: false });

export const MOTION = "(prefers-reduced-motion: no-preference)";
const HEX = "0123456789abcdef";

export const canMove = () => matchMedia(MOTION).matches;

/** Whether the page should run its pinned 3D version. False on the server, so the plain version is what ships in the HTML. */
export const useLive = () =>
  useSyncExternalStore(
    (notify) => {
      const query = matchMedia(`${MOTION} and (min-height: 540px)`);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    supportsLive,
    () => false,
  );

/** Scrolls to an element, measured after pinned sections have taken their space. */
export function travel(target: Element | number, offset = 0) {
  const y =
    typeof target === "number"
      ? target
      : (target.closest(".pin-spacer") ?? target).getBoundingClientRect().top + scrollY - offset;
  gsap.to(window, { scrollTo: { y, autoKill: true }, duration: canMove() ? 1.3 : 0, ease: "power3.inOut" });
}

/** Text spins into place through hex digits. */
export function dial(element: Element, { delay = 0, turns = 4, each = 0.045 } = {}) {
  const split = SplitText.create(element, { type: "words,chars", charsClass: "wheel", wordsClass: "wheel-word" });
  const wheels = split.chars as HTMLElement[];
  wheels.forEach((wheel, i) => {
    const strip = document.createElement("span");
    strip.className = "wheel-strip";
    for (let k = turns + (i % 3); k >= 1; k--) {
      const ghost = document.createElement("i");
      ghost.style.top = `${-k * 100}%`;
      ghost.textContent = HEX[(i * 7 + k * 5) % HEX.length];
      strip.append(ghost);
    }
    strip.append(wheel.textContent ?? "");
    wheel.replaceChildren(strip);
  });
  return gsap.fromTo(
    wheels.map((wheel) => wheel.firstElementChild),
    { yPercent: (i: number) => (turns + (i % 3)) * 100 },
    { yPercent: 0, duration: 1.25, ease: "power4.inOut", stagger: each, delay, onComplete: () => split.revert() },
  );
}

/** Entrances every page shares. Elements opt in with data attributes, and nothing is hidden before this runs. */
export function useEntrances(scope: React.RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, scope.current);
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        let current = true;
        document.fonts.ready.then(() => {
          if (!current) return;
          all("[data-dial]").forEach((element) => {
            gsap.set(element, { autoAlpha: 0 });
            ScrollTrigger.create({
              trigger: element,
              start: "top 90%",
              once: true,
              onEnter: () => {
                gsap.set(element, { autoAlpha: 1 });
                dial(element);
              },
            });
          });
          ScrollTrigger.refresh();
        });

        all("[data-lit]").forEach((element) =>
          SplitText.create(element, {
            type: "words",
            autoSplit: true,
            onSplit: (split) =>
              gsap.from(split.words, {
                opacity: 0.22,
                stagger: 0.05,
                ease: "none",
                scrollTrigger: { trigger: element, start: "top 85%", end: "bottom 55%", scrub: 0.3 },
              }),
          }),
        );

        const slides = all("[data-slide]");
        gsap.set(slides, { xPercent: (i: number) => (i % 2 ? 6 : -6), y: 40, opacity: 0 });
        ScrollTrigger.batch(slides, {
          start: "top 94%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { xPercent: 0, y: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.07, clearProps: "all" }),
        });
        return () => {
          current = false;
        };
      });

      mm.add(`${MOTION} and (hover: hover) and (pointer: fine)`, () => {
        const stop = new AbortController();
        const options = { signal: stop.signal };
        all("[data-pull]").forEach((element) => {
          const x = gsap.quickTo(element, "x", { duration: 0.5, ease: "power3" });
          const y = gsap.quickTo(element, "y", { duration: 0.5, ease: "power3" });
          element.addEventListener("pointermove", (event) => {
            const box = element.getBoundingClientRect();
            x((event.clientX - box.left - box.width / 2) * 0.3);
            y((event.clientY - box.top - box.height / 2) * 0.4);
          }, options);
          element.addEventListener("pointerleave", () => {
            x(0);
            y(0);
          }, options);
        });
        return () => stop.abort();
      });
    },
    { scope },
  );
}

export { Flip, gsap, ScrollTrigger, useGSAP };
