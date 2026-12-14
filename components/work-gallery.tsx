"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, DoorOpen, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { projects, type Project } from "../app/content";
import { ProjectArt } from "./project-art";
import { GalleryScene, SceneBoundary, supportsWebGL } from "./gallery-view";
import "./work-gallery.css";

export function WorkGallery({ onProject, onOpenChange }: {
  onProject: (project: Project) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const entry = useRef<HTMLButtonElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [opened, setOpened] = useState(false);
  const [webGL, setWebGL] = useState(false);
  const current = projects[step];

  function openGallery() {
    setStep(0);
    setWebGL(!window.matchMedia("(prefers-reduced-motion: reduce)").matches && supportsWebGL());
    setOpened(true);
    dialog.current?.showModal();
    onOpenChange(true);
  }

  function advance(change: number) {
    setStep((value) => Math.max(0, Math.min(projects.length - 1, value + change)));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      advance(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function completeSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.4) advance(x < 0 ? 1 : -1);
  }

  function viewCurrentProject() {
    dialog.current?.close();
    onProject(current);
  }

  return <>
    <button ref={entry} type="button" onClick={openGallery} className="button button-outline" aria-haspopup="dialog">
      <DoorOpen size={17} /> Open full-screen tour
    </button>
    <dialog ref={dialog} aria-labelledby="gallery-title" className="gallery-dialog" onKeyDown={onKeyDown}
      onClose={() => {
        setOpened(false);
        onOpenChange(false);
        if (!document.querySelector(".project-dialog[open]")) entry.current?.focus({ preventScroll: true });
      }}>
      {opened && <div className="gallery-layout">
        <div className="gallery-stage" aria-hidden="true"
          onPointerDown={(event) => {
            if (event.pointerType !== "touch") return;
            gesture.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={completeSwipe}
          onPointerCancel={() => { gesture.current = null; }}>
          {webGL && !reduceMotion ? <SceneBoundary fallback={<ProjectArt type={current.art} />}>
            <GalleryScene index={step} />
          </SceneBoundary> : <ProjectArt type={current.art} />}
        </div>
        <div className="gallery-vignette" aria-hidden="true" />
        <header className="gallery-toolbar">
          <h2 id="gallery-title"><span /> Project gallery</h2>
          <button type="button" className="icon-button" aria-label="Close gallery" onClick={() => dialog.current?.close()} autoFocus><X size={23} /></button>
        </header>
        <div className="gallery-info">
          <div className="gallery-current" aria-live="polite" aria-atomic="true">
            <div className="gallery-exhibit-copy" key={current.title}>
              <span>{current.category}</span>
              <h3>{current.title}</h3>
              <p>{current.description}</p>
            </div>
          </div>
          <button className="button button-outline gallery-project" type="button" onClick={viewCurrentProject} aria-haspopup="dialog">
            Project details <ArrowUpRight size={16} />
          </button>
        </div>
        <nav className="gallery-navigation" aria-label="Gallery exhibits">
          <div className="gallery-stops">
            <span className="gallery-count">{String(step + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
            <div className="gallery-progress">
              {projects.map((project, index) => <button type="button" key={project.title} aria-label={`Go to ${project.title}`}
                aria-current={step === index ? "step" : undefined} onClick={() => setStep(index)} />)}
            </div>
          </div>
          <div className="gallery-arrows">
            <button className="icon-button" type="button" aria-label="Previous exhibit" disabled={step === 0} onClick={() => advance(-1)}><ArrowLeft size={22} /></button>
            <button className="icon-button" type="button" aria-label="Next exhibit" disabled={step === projects.length - 1} onClick={() => advance(1)}><ArrowRight size={22} /></button>
          </div>
        </nav>
      </div>}
    </dialog>
  </>;
}
