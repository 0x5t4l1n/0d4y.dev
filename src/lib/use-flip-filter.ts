"use client";

import { useRef, useState } from "react";
import { canMove, Flip, gsap, ScrollTrigger, useGSAP } from "./motion";

/** Filter state for a list whose items slide to their new places. Hidden items stay in the page with the `hidden` attribute. */
export function useFlipFilter<T extends string>(initial: T) {
  const [filter, setFilter] = useState<T>(initial);
  const list = useRef<HTMLUListElement>(null);
  const before = useRef<Flip.FlipState | null>(null);

  useGSAP(
    () => {
      if (!before.current) return;
      Flip.from(before.current, {
        duration: 0.6,
        ease: "expo.inOut",
        absolute: true,
        scale: false,
        onEnter: (items) => gsap.fromTo(items, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.5, ease: "expo.out", stagger: 0.03 }),
        onLeave: (items) => gsap.to(items, { opacity: 0, x: 60, duration: 0.3 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
      before.current = null;
    },
    { scope: list, dependencies: [filter] },
  );

  const choose = (next: T) => {
    if (list.current && canMove()) before.current = Flip.getState(list.current.children);
    setFilter(next);
  };
  return { filter, choose, list };
}
