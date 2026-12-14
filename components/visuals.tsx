"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

const Orbit = dynamic(() => import("./orbit"), { ssr: false, loading: () => <span className="orbit-fallback" /> });

export function HeroOrbit({ portrait }: { portrait?: string }) {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(true);
  const visual = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!visual.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(visual.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) return;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    const timer = window.setTimeout(() => setEnabled(true), 140);
    return () => window.clearTimeout(timer);
  }, [reduced]);
  useEffect(() => {
    const element = visual.current;
    const hero = element?.closest(".hero");
    if (!element || !hero || reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    async function animate() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add({ desktop: "(min-width: 621px)", mobile: "(max-width: 620px)" }, ({ conditions }) => {
        const desktop = conditions?.desktop;
        gsap.to(element, {
          "--scroll-shift": desktop ? "122px" : "34px",
          "--scroll-fade": desktop ? .38 : .76,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        });
      });
      cleanup = () => media.revert();
    }
    void animate();
    return () => { cancelled = true; cleanup?.(); };
  }, [reduced]);
  function move(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pointer-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 24}px`);
    event.currentTarget.style.setProperty("--pointer-y", `${((event.clientY - bounds.top) / bounds.height - .5) * 24}px`);
  }
  return <div className="visual" ref={visual} onPointerMove={move}
    onPointerLeave={(event) => { event.currentTarget.style.removeProperty("--pointer-x"); event.currentTarget.style.removeProperty("--pointer-y"); }}
    aria-label={portrait ? "Portrait of Krish Sahu" : undefined}>
    <div className="visual-backdrop" aria-hidden="true" />
    <div className="visual-grid" aria-hidden="true" />
    <div className="orbit-scene" aria-hidden="true">{enabled && !reduced ? <Orbit active={visible} /> : null}</div>
    {portrait && <div className="portrait-position">
      <figure className="portrait-frame"><img src={portrait} alt="Krish Sahu" fetchPriority="high" width={1254} height={1254} /></figure>
    </div>}
    <div className="visual-reticle" aria-hidden="true"><span /><span /><span /><span /></div>
  </div>;
}

export function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return <motion.div initial={false} whileInView={reduced ? undefined : { opacity: [0.8, 1], y: [12, 0] }} viewport={{ once: true, margin: "0px 0px -55px" }} transition={{ duration: .55 }}>{children}</motion.div>;
}

export function TimelineMotion({ children }: { children: ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!container || reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    async function animate() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.fromTo(".timeline-progress", { scaleY: 0 }, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: container, start: "top 84%", end: "bottom 68%", scrub: .45 },
        });
      }, container ?? undefined);
      cleanup = () => context.revert();
    }
    void animate();
    return () => { cancelled = true; cleanup?.(); };
  }, [container, reduced]);
  return <div className="timeline-motion" ref={setContainer}><div className="timeline-progress" aria-hidden="true" />{children}</div>;
}
