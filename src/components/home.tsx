"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { manifestUrl, mirror } from "@/data/mirror";
import { mirrorService } from "@/data/site";
import { steps } from "@/data/steps";
import { planned, tools } from "@/data/tools";
import { formatUtc } from "@/lib/format";
import { dial, gsap, MOTION, ScrollTrigger, travel, useGSAP, useLive } from "@/lib/motion";
import { createState } from "@/lib/rig-state";
import { supportsLive } from "@/lib/supports-live";
import { MirrorSummary } from "./mirror-status";
import { RigFallback } from "./rig-fallback";
import type { mountRig } from "./rig-scene";
import { Roll } from "./roll";
import { ToolCard } from "./tool-card";

/** Picks the pinned layout before first paint, so nothing jumps when React takes over. */
const early = `document.currentScript.parentElement.classList.toggle("live",(${supportsLive})())`;

const COUNT = steps.length;
/** Timeline units of the pinned scene: one per step, then the turn, the word and the flood. */
const LENGTH = COUNT + 3.2;

const sites = mirror.entries.filter((e) => e.group === "site");
const belts = [sites.slice(0, Math.ceil(sites.length / 2)), sites.slice(Math.ceil(sites.length / 2))];
const checked = sites.filter((e) => e.sha256).slice(0, 3);

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef(createState());
  const pinned = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const [broken, setBroken] = useState(false);
  const live = useLive() && !broken;

  /* The 3D code is large, so it loads after the text is on screen. */
  useEffect(() => {
    if (!live) return;
    let current = true;
    let scene: Awaited<ReturnType<typeof mountRig>> | undefined;
    const element = canvas.current!;
    const s = state.current;
    const tick = (_: number, delta: number) => {
      if (element.dataset.near !== "false" && !document.hidden) scene?.render(Math.min(delta, 50) / 1000);
    };
    const aim = (event: PointerEvent) => {
      if (event.pointerType === "mouse") scene?.aim((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    };
    const fail = () => {
      if (current) setBroken(true);
    };
    import("./rig-scene")
      .then(({ mountRig: mount }) => (current ? mount(element, s) : undefined))
      .then((mounted) => {
        if (!current) return mounted?.dispose();
        scene = mounted;
        gsap.fromTo(s, { intro: 0 }, { intro: 1, duration: 1.9, ease: "bounce.out", delay: 0.2 });
        gsap.ticker.add(tick);
        addEventListener("pointermove", aim, { passive: true });
        element.addEventListener("webglcontextlost", fail);
      })
      .catch((error) => {
        console.warn("3D model unavailable, showing the drawing instead.", error);
        fail();
      });
    return () => {
      current = false;
      gsap.killTweensOf(s);
      gsap.ticker.remove(tick);
      removeEventListener("pointermove", aim);
      element.removeEventListener("webglcontextlost", fail);
      scene?.dispose();
    };
  }, [live]);

  useGSAP(
    () => {
      if (!live) return;
      const s = Object.assign(state.current, { leave: 0, enter: 0, pick: 0, open: 0, contact: 0, spin: 0 });
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root.current);

      /* Nothing is drawn while a sheet covers the whole window. */
      const near = () => {
        const covered = all(".sheet").some((sheet) => {
          const box = sheet.getBoundingClientRect();
          return box.top <= 0 && box.bottom >= innerHeight;
        });
        canvas.current!.dataset.near = String(!covered);
      };
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: near, onRefresh: near });

      const words = all(".name span");
      gsap.set(words, { autoAlpha: 0 });
      let current = true;
      document.fonts.ready.then(() => {
        if (!current) return;
        words.forEach((word, i) => {
          gsap.set(word, { autoAlpha: 1 });
          dial(word, { delay: 0.35 + i * 0.25, turns: 7, each: 0.06 });
        });
      });
      gsap.from(".hero-text > *", { y: 50, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, delay: 0.9 });

      /* The two lines leave in opposite directions, like a thing and its reflection. */
      gsap.fromTo(".name span", { xPercent: 0 }, {
        xPercent: (i) => (i % 2 ? 55 : -55),
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });
      /* On a phone the text would pass over the model, so it fades first. */
      if (matchMedia("(orientation: portrait)").matches) {
        gsap.fromTo(".hero-text", { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "18% top", scrub: true } });
      }
      gsap.fromTo(s, { leave: 0 }, { leave: 1, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 40%", scrub: 0.6 } });
      gsap.fromTo(s, { enter: 0 }, { enter: 1, ease: "none", scrollTrigger: { trigger: ".stack", start: "top 85%", end: "top top", scrub: 0.6 } });

      gsap.set(".flood", { "--r": "0%" });
      const work = gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".stack",
            start: "top top",
            end: () => `+=${innerHeight * 5}`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            onUpdate: (self) => setActive(Math.min(COUNT, Math.floor(self.progress * LENGTH))),
          },
        })
        .fromTo(s, { pick: 0 }, { pick: COUNT, duration: COUNT }, 0)
        .fromTo(s, { open: 0 }, { open: 1, duration: 2.6 }, COUNT)
        .fromTo(".opened", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, COUNT + 1)
        .fromTo(".opened span", { yPercent: 120, rotation: 10 }, { yPercent: 0, rotation: 0, duration: 0.5, stagger: 0.05, ease: "back.out(1.6)" }, COUNT + 1)
        .to(".flood", { "--r": "50%", duration: 0.8, ease: "power2.in" }, COUNT + 2.4);
      pinned.current = work.scrollTrigger ?? null;
      return () => {
        current = false;
      };
    },
    { scope: root, dependencies: [live], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root.current);
      const mm = gsap.matchMedia();

      if (live) {
        mm.add("(min-width: 900px) and (min-height: 640px)", () => {
          const track = root.current!.querySelector<HTMLElement>(".track")!;
          const distance = () => track.scrollWidth - innerWidth;
          const slide = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: { trigger: ".projects", start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
          });
          all(".track .card").forEach((card, i) => {
            const run = { trigger: card, containerAnimation: slide, start: "left right", scrub: true };
            gsap.from(card, { rotation: i % 2 ? 9 : -9, yPercent: i % 2 ? -18 : 18, ease: "none", scrollTrigger: { ...run, end: "left 50%" } });
            gsap.from(card.querySelector("h3"), { xPercent: 45, ease: "none", scrollTrigger: { ...run, end: "left 25%" } });
          });
        });
      }

      /* Everything below the pinned cards is set up after them, so its start includes their length. */
      mm.add(MOTION, () => {
        all(".belt-pair").forEach((pair, i) => {
          pair.querySelectorAll<HTMLElement>(".belt").forEach((belt, reflection) => {
            const distance = () => Math.max(0, belt.scrollWidth - innerWidth);
            gsap.fromTo(belt, { x: () => (i % 2 ? -distance() : 0) }, {
              x: () => (i % 2 ? 0 : -distance()),
              ease: "none",
              /* The reflection trails its row, then catches up. */
              scrollTrigger: { trigger: ".names", start: "top bottom", end: "bottom top", scrub: reflection ? 1.3 : 0.4, invalidateOnRefresh: true },
            });
          });
        });
        const lean = gsap.quickTo(".belt li", "skewX", { duration: 0.4, ease: "power3" });
        ScrollTrigger.create({ trigger: ".names", onUpdate: (self) => lean(gsap.utils.clamp(-16, 16, self.getVelocity() / -140)) });
        const upright = () => {
          lean(0);
        };
        ScrollTrigger.addEventListener("scrollEnd", upright);

        /* The checksum drops in between a site and its copy, like a stamp. */
        all(".sums li").forEach((item) => {
          gsap
            .timeline({ scrollTrigger: { trigger: item, start: "top 88%", end: "top 48%", scrub: 0.4 } })
            .from(item.querySelector(".before"), { xPercent: -30, opacity: 0, duration: 0.5 }, 0)
            .from(item.querySelector(".after"), { x: 160, opacity: 0, duration: 0.5 }, 0)
            .from(item.querySelector("mark"), { y: -130, rotation: -9, opacity: 0, duration: 0.6, ease: "back.out(1.7)" }, 0.4);
        });

        all(".bolt").forEach((bolt) => {
          gsap.from(bolt, { xPercent: 104, ease: "none", scrollTrigger: { trigger: bolt.parentElement, start: "top 98%", end: "top 58%", scrub: 0.5 } });
        });
        if (live) {
          gsap.fromTo(state.current, { contact: 0 }, { contact: 1, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".meet", start: "top bottom", end: "top top", scrub: 0.5 } });
        }
        return () => ScrollTrigger.removeEventListener("scrollEnd", upright);
      });
    },
    { scope: root, dependencies: [live], revertOnUpdate: true },
  );

  /* A hash from another page lands before the pinned parts have their length, so aim again. */
  useEffect(() => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (!target) return;
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      travel(target);
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  /* Dragging the hero spins the model. It always comes to rest facing the front. */
  const grab = (event: React.PointerEvent) => {
    if (!live || (event.target as Element).closest("a, button")) return;
    const s = state.current;
    let last = event.clientX;
    let speed = 0;
    gsap.killTweensOf(s, "spin");
    const stop = new AbortController();
    const options = { signal: stop.signal };
    addEventListener("pointermove", (e) => {
      speed = (e.clientX - last) * 0.009;
      last = e.clientX;
      s.spin += speed;
    }, options);
    const drop = () => {
      stop.abort();
      const rest = Math.round((s.spin + speed * 12) / (Math.PI * 2)) * Math.PI * 2;
      gsap.to(s, { spin: rest, duration: 1.8, ease: "elastic.out(1, 0.55)", onComplete: () => void (s.spin = 0) });
    };
    addEventListener("pointerup", drop, options);
    addEventListener("pointercancel", drop, options);
  };

  const toStep = (i: number) => {
    const pin = pinned.current;
    if (pin) travel(pin.start + ((i + 0.72) / LENGTH) * (pin.end - pin.start));
  };
  const toTools = (event: React.MouseEvent) => {
    event.preventDefault();
    travel(document.getElementById("open-source")!);
  };

  const at = Math.min(active, COUNT - 1);
  return (
    <div ref={root} className={live ? "home live" : "home"} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: early }} />
      {live && <canvas ref={canvas} className="rig" aria-hidden="true" />}

      <section className="hero" onPointerDown={grab}>
        <h1 className="name" aria-label="Open tools, kept twice."><span>Open tools,</span> <span>kept twice.</span></h1>
        {!live && <RigFallback />}
        <div className="hero-text">
          <p>Open-source security tools, and a checksummed mirror of the sites behind them.</p>
          <p className="hero-actions">
            <Link className="button" data-pull href="/tools/"><Roll>Browse Tools</Roll></Link>
            <Link className="button line" data-pull href="/mirror/"><Roll>Mirror Status</Roll></Link>
          </p>
        </div>
      </section>

      <section className="stack" aria-labelledby="stack-title">
        <div className="panel" data-done={active >= COUNT || undefined}>
          <h2 id="stack-title">How a copy is made</h2>
          <p className="panel-lead">Four parts, and none of them counts until its copy matches.</p>
          <p className="count" aria-hidden="true"><b key={at}>{at + 1}</b> of {COUNT}</p>
          <ol>
            {steps.map((step, i) => (
              <li key={step.name} className="step" data-on={i === at || undefined}>
                <h3>{step.name}</h3>
                <p className="step-text">{step.text}</p>
                <Link className="button" href={step.link.href}><Roll>{step.link.label}</Roll></Link>
              </li>
            ))}
          </ol>
          <div className="ticks">
            {steps.map((step, i) => (
              <button
                key={step.name}
                type="button"
                data-set={i < active || undefined}
                aria-current={i === active ? "step" : undefined}
                aria-label={`${step.glyph}, step ${i + 1}: ${step.name}`}
                onClick={() => toStep(i)}
              >
                <span aria-hidden="true">{step.glyph}</span>
              </button>
            ))}
          </div>
          <a className="text-link skip-steps" href="#open-source" onClick={toTools}>Skip to the tools</a>
        </div>
        <p className="opened" aria-hidden="true">{[..."Mirrored"].map((letter, i) => <span key={i}>{letter}</span>)}</p>
        <div className="flood" aria-hidden="true" />
      </section>

      <section id="open-source" className="sheet projects" aria-labelledby="projects-title">
        <div className="track">
          <div className="projects-title">
            <h2 id="projects-title" data-dial>Open source</h2>
            <p>Public code with a release or a repository you can install from today.</p>
            <Link className="button ink" data-pull href="/tools/"><Roll>Filter by category</Roll></Link>
          </div>
          <ul className="track-cards">
            {tools.map((tool) => <ToolCard key={tool.repo} tool={tool} />)}
            <li className="card next">
              <p className="card-top">Coming soon</p>
              <h3>Next up</h3>
              <ul>{planned.map((slot) => <li key={slot.name}>{slot.name}</li>)}</ul>
            </li>
          </ul>
        </div>
      </section>

      {/* The mirror's policies and removal pages link to /#mirrors. */}
      <section id="mirrors" className="sheet names" aria-labelledby="names-title">
        <h2 id="names-title" data-dial>Copies of</h2>
        {belts.map((row, i) => (
          <div key={i} className="belt-pair">
            <ul className="belt">{row.map((e) => <li key={e.host}>{e.name}</li>)}</ul>
            <ul className="belt reflection" aria-hidden="true">{row.map((e) => <li key={e.host}>{e.name}</li>)}</ul>
          </div>
        ))}
      </section>

      <section className="sheet sums" aria-labelledby="sums-title">
        <h2 id="sums-title" data-dial>Check the bytes</h2>
        <p className="intro">The red part is the start of the SHA-256 that identifies each copy.</p>
        <ul>
          {checked.map((e) => (
            <li key={e.host}>
              <a href={manifestUrl(e)}>
                <code>
                  <span className="before">{e.upstream}</span> <mark>{e.sha256!.slice(0, 12)}</mark> <span className="after">{e.pages} {e.pages === 1 ? "page" : "pages"}</span>
                </code>
                <span>{e.description}</span>
                <span className="when">{e.syncedAt && formatUtc(e.syncedAt)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="sheet service" aria-labelledby="service-title">
        <h2 id="service-title" data-dial>Is it up right now?</h2>
        <MirrorSummary />
        <Link className="button ink" data-pull href="/mirror/"><Roll>Open the mirror index</Roll></Link>
        <ul className="bolts">
          {mirrorService.slice(0, 4).map(({ label, text, href }) => (
            <li key={href}>
              <a className="bolt" href={href}><strong>{label}</strong><span>{text}</span></a>
            </li>
          ))}
        </ul>
      </section>

      <section className="meet" aria-labelledby="meet-title">
        <h2 id="meet-title" data-dial>Say hello</h2>
        {!live && <RigFallback />}
      </section>
    </div>
  );
}
