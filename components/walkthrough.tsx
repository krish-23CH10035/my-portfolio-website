"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Menu, X } from "lucide-react";
import "./walkthrough.css";

const stops = [
  { id: "top", label: "Entrance" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

type Destination = Exclude<typeof stops[number]["id"], "top">;

export function WalkthroughHeader() {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(0);
  const fill = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = stops.map(({ id }) => document.getElementById(id));
    let frame = 0;
    let previous = -1;

    function readPosition() {
      frame = 0;
      const threshold = Math.min(220, window.innerHeight * .29);
      const positions = sections.map((section) => section?.getBoundingClientRect().top ?? Infinity);
      let index = 0;
      for (let i = 1; i < positions.length; i++) {
        if (positions[i] <= threshold) index = i;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) {
        index = stops.length - 1;
      }
      const start = positions[index];
      const end = positions[index + 1];
      const fraction = end !== undefined && Number.isFinite(end)
        ? Math.max(0, Math.min(1, (threshold - start) / (end - start)))
        : 0;
      fill.current?.style.setProperty("--route-progress", String((index + fraction) / (stops.length - 1)));
      if (index !== previous) {
        previous = index;
        setActive(index);
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(readPosition);
    }

    const resize = new ResizeObserver(schedule);
    const main = document.getElementById("main");
    if (main) resize.observe(main);
    readPosition();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize.disconnect();
    };
  }, []);

  return <header className="site-header route-header" onKeyDown={(event) => {
    if (event.key !== "Escape" || !menu) return;
    setMenu(false);
    toggle.current?.focus();
  }}>
    <div className="shell header-inner">
      <a className="brand" href="#top" aria-label="Krish Sahu home" onClick={() => setMenu(false)}>
        <span className="brand-icon">KS<span>.</span></span><span>KRISH SAHU</span>
      </a>
      <nav className={menu ? "nav-links open" : "nav-links"} id="primary-nav" aria-label="Primary navigation">
        {stops.map(({ id, label }, index) => <a key={id} href={`#${id}`}
          className={id === "contact" ? "mobile-contact" : undefined}
          aria-current={index === active ? "location" : undefined} onClick={() => setMenu(false)}>{label}</a>)}
      </nav>
      <a className="header-contact" href="#contact" aria-current={active === stops.length - 1 ? "location" : undefined}>
        Contact <ArrowUpRight size={15} />
      </a>
      <div className="route-mobile">
        <span className="route-room-label">{stops[active].label}</span>
        <button type="button" ref={toggle} className="icon-button menu-toggle"
          aria-label={menu ? "Close navigation" : "Open navigation"} aria-expanded={menu}
          aria-controls="primary-nav" onClick={() => setMenu(!menu)}>
          {menu ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </div>
    <span className="route-progress" ref={fill} aria-hidden="true" />
  </header>;
}

export function Passage({ to, label }: { to: Destination; label: string }) {
  return <div className={`passage passage--${to}`}>
    <div className="passage-architecture" aria-hidden="true">
      <div className="passage-frames"><i /><i /><i /><i /></div>
      <div className="passage-rail" />
    </div>
    <a className="shell passage-link" href={`#${to}`}>
      <span>{label}</span><span className="passage-arrow"><ArrowDown size={19} /></span>
    </a>
  </div>;
}
