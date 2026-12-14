"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { projects, slug, type Project } from "../app/content";
import { GalleryScene, SceneBoundary, supportsWebGL } from "./gallery-view";
import { ProjectArt } from "./project-art";
import "./project-corridor.css";

export function ProjectCorridor({ onProject, paused }: {
  onProject: (project: Project) => void;
  paused: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [current, setCurrent] = useState(0);
  const [immersive, setImmersive] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const onUnavailable = useCallback(() => setImmersive(false), []);

  useEffect(() => {
    const corridor = root.current;
    const firstChapter = corridor?.querySelector<HTMLElement>(".corridor-chapter");
    if (!corridor || !firstChapter) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setImmersive(!reducedMotion.matches && supportsWebGL());
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preference();
      setMounted(true);
      preload.disconnect();
    }, { rootMargin: "320px 0px" });
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    preload.observe(corridor);
    visibility.observe(corridor);
    reducedMotion.addEventListener("change", preference);

    const header = document.querySelector<HTMLElement>(".site-header");
    let frame = 0;
    let lastChapter = -1;
    function measure() {
      if (!corridor || !firstChapter) return;
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const chapterSize = firstChapter.getBoundingClientRect().height;
      const distance = headerHeight - corridor.getBoundingClientRect().top;
      const position = Math.min(projects.length - 1, Math.max(0, distance / chapterSize));
      progress.current = Number.isFinite(position) ? position : 0;
      const chapter = Math.round(progress.current);
      if (chapter === lastChapter) return;
      lastChapter = chapter;
      setCurrent(chapter);
    }
    function queueMeasure() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; measure(); });
    }

    const layout = new ResizeObserver(queueMeasure);
    layout.observe(firstChapter);
    measure();
    window.addEventListener("scroll", queueMeasure, { passive: true });
    window.addEventListener("resize", queueMeasure);
    return () => {
      window.cancelAnimationFrame(frame);
      preload.disconnect();
      visibility.disconnect();
      layout.disconnect();
      reducedMotion.removeEventListener("change", preference);
      window.removeEventListener("scroll", queueMeasure);
      window.removeEventListener("resize", queueMeasure);
    };
  }, []);

  return <div className="corridor" ref={root} data-immersive={immersive && mounted}>
    {immersive && mounted && <div className="corridor-stage" aria-hidden="true">
      <SceneBoundary onUnavailable={onUnavailable}>
        <GalleryScene index={0} travel={progress} active={visible && !paused} />
      </SceneBoundary>
    </div>}
    <nav className="corridor-nav" aria-label="Project chapters">
      <div className="shell corridor-nav-inner">
        <span className="corridor-travel-hint"><ArrowDown size={13} /> Scroll to explore</span>
        <div className="corridor-stops">
          {projects.map((project, index) => <a key={project.title} href={`#${slug(project.title)}`}
            aria-label={`Go to ${project.title}`} title={project.title} aria-current={current === index ? "step" : undefined}>
            {String(index + 1).padStart(2, "0")}
          </a>)}
        </div>
      </div>
    </nav>
    {projects.map((project, index) => <article className="corridor-chapter" id={slug(project.title)} key={project.title}
      aria-labelledby={`${slug(project.title)}-heading`}>
      {!(immersive && mounted) && <div className="corridor-art"><ProjectArt type={project.art} /></div>}
      <div className="shell corridor-chapter-inner">
        <div className="corridor-copy" data-current={current === index}>
          <p className="project-category"><span className="corridor-marker" />{project.category}</p>
          <h3 id={`${slug(project.title)}-heading`}>{project.title}</h3>
          <p className="corridor-description">{project.description}</p>
          <div className="tags">{project.stack.slice(0, 4).map((item) => <span key={item}>{item}</span>)}</div>
          <button type="button" className="button button-outline corridor-project" onClick={() => onProject(project)} aria-haspopup="dialog"
            aria-label={`View ${project.title} details`}>
            Project details <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </article>)}
  </div>;
}
