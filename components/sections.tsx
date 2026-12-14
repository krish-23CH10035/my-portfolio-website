"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Award, AudioLines, BrainCircuit, Camera, ChevronDown, Code2, Dumbbell, Github, GraduationCap, Orbit, RotateCcw, Waves, X } from "lucide-react";
import { achievements, experience, skills, skillLinks, slug, type Project } from "../app/content";
import { ProjectArt } from "./project-art";
import { WorkGallery } from "./work-gallery";
import { ProjectCorridor } from "./project-corridor";
import { Reveal, TimelineMotion } from "./visuals";

export function SectionHead({ label, title, body }: { label: string; title: string; body?: string }) {
  return <div className="section-head"><p className="eyebrow"><span />{label}</p><h2>{title}<span>.</span></h2>{body && <p>{body}</p>}</div>;
}

export function Projects() {
  const [active, setActive] = useState<Project | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (active && !dialog.current?.open) dialog.current?.showModal(); }, [active]);

  return <section id="work" className="section">
    <div className="shell">
      <Reveal><div className="work-heading">
        <div><p className="eyebrow"><span />SELECTED WORK</p><h2>Work in <em>motion.</em></h2></div>
        <div className="work-tour-intro">
          <p>Walk through five projects in AI, real-time applications and systems engineering.</p>
          <WorkGallery onProject={setActive} onOpenChange={setTourOpen} />
        </div>
      </div></Reveal>
    </div>
    <ProjectCorridor onProject={setActive} paused={tourOpen || active !== null} />
    <dialog ref={dialog} className="project-dialog" aria-labelledby="project-title" onClose={() => setActive(null)} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      {active && <div className="dialog-inner">
        <button className="icon-button dialog-close" aria-label="Close project details" onClick={() => dialog.current?.close()} autoFocus><X size={22} /></button>
        <ProjectArt type={active.art} />
        <div className="dialog-copy"><p className="project-category">{active.category}</p><h3 id="project-title">{active.title}</h3><p>{active.description}</p>
          <ul>{active.details.map((line) => <li key={line}>{line}</li>)}</ul>
          <div className="tags">{active.stack.map((item) => <span key={item}>{item}</span>)}</div>
          <div className="actions dialog-actions">
            {active.github ? <a className="button button-outline" href={active.github}><Github size={17} /> GitHub <ArrowUpRight size={15} /></a> : <button className="button button-outline" type="button" disabled><Github size={17} /> GitHub link pending</button>}
            {active.demo && <a className="button button-primary" href={active.demo}>Live demo <ArrowUpRight size={16} /></a>}
          </div>
        </div>
      </div>}
    </dialog>
  </section>;
}

export function Experience() {
  return <section id="experience" className="section section-tinted">
    <div className="shell">
      <Reveal><SectionHead label="EXPERIENCE" title="Work & leadership" body="Engineering internships, AI search and campus leadership at IIT Kharagpur." /></Reveal>
      <TimelineMotion><div className="timeline">{experience.map((item, index) => <details id={slug(item.company)} key={item.company} open={index === 0}>
        <summary><div><span className="timeline-date">{item.dates}</span><h3>{item.company}</h3><p>{item.role}</p></div><ChevronDown size={21} /></summary>
        <ul>{item.details.map((line) => <li key={line}>{line}</li>)}</ul>
      </details>)}</div></TimelineMotion>
    </div>
  </section>;
}

const identities = [
  { title: "Engineering", icon: Code2, detail: "I build scalable systems and full-stack applications, drawing on data structures, algorithms and software architecture." },
  { title: "Artificial intelligence", icon: BrainCircuit, detail: "I work with LLMs, retrieval and autonomous agents to build applications that can reason over context and take useful actions." },
  { title: "Creativity", icon: Camera, detail: "Photography, visual storytelling and music give me ways to pay attention to detail and express ideas." },
  { title: "Discipline", icon: Orbit, detail: "Fitness, yoga and personal development are how I practice consistency, focus and balance." },
];

export function About({ portrait }: { portrait?: string }) {
  const [selected, setSelected] = useState(0);
  return <section id="about" className="section shell">
    <Reveal><div className="about-room-intro">
      <div>
        <SectionHead label="ABOUT ME" title="Behind the work" body="I’m a software engineer and final-year B.Tech student at IIT Kharagpur, interested in scalable systems and intelligent autonomous applications." />
        <nav className="about-room-index" aria-label="About sections">
          <a href="#experience">Experience <ArrowDownRight size={14} /></a>
          <a href="#achievements">Milestones <ArrowDownRight size={14} /></a>
          <a href="#interests">Interests <ArrowDownRight size={14} /></a>
        </nav>
      </div>
      {portrait && <figure className="about-room-photo"><img src={portrait} alt="Portrait of Krish Sahu" width={1254} height={1254} loading="lazy" decoding="async" /></figure>}
    </div></Reveal>
    <div className="identity-grid">{identities.map(({ title, icon: Icon }, index) => <button type="button" key={title} className="identity-card" aria-pressed={index === selected} onClick={() => setSelected(index)}>
      <div className="identity-icon"><Icon size={32} strokeWidth={1.4} /></div><span>{title}</span><ArrowDownRight size={16} />
    </button>)}</div>
    <div className="identity-detail" aria-live="polite"><strong>{identities[selected].title}</strong><p>{identities[selected].detail}</p></div>
    <article className="education"><GraduationCap size={29} /><div><p className="eyebrow">EDUCATION</p><h3>Indian Institute of Technology Kharagpur</h3><p>B.Tech (Hons.) in Chemical Engineering · Minor in Computer Science and Engineering</p><p>Microspecialization in Innovation and Entrepreneurship</p></div><span className="education-year">Expected 2027</span></article>
  </section>;
}

export function Skills() {
  const [selected, setSelected] = useState(0);
  const [item, setItem] = useState("");
  const [rotation, setRotation] = useState(0);
  const drag = useRef<{ x: number; y: number; angle: number; moved: boolean } | null>(null);
  const current = skills[selected];
  const related = item ? skillLinks[item] : current.related;
  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, angle: rotation, moved: false };
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const distance = event.clientX - drag.current.x;
    const verticalDistance = event.clientY - drag.current.y;
    if (Math.abs(distance) > 6 && Math.abs(distance) > Math.abs(verticalDistance) && !drag.current.moved) {
      drag.current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (drag.current.moved) setRotation(drag.current.angle + distance * .65);
  }
  return <section id="skills" className="section skills-room">
    <div className="shell">
      <Reveal><SectionHead label="TECHNICAL SKILLS" title="The stack" body="Explore the technologies I use and the work they connect to." /></Reveal>
      <div className="skills-layout">
        <div className="constellation" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }}>
          <div className="constellation-rings" aria-hidden="true"><i /><i /><i /><Orbit size={65} strokeWidth={.75} /></div>
          <div className="constellation-nodes" style={{ transform: `rotate(${rotation}deg)` }}>
            {skills.map((skill, index) => {
              const angle = (index / skills.length) * Math.PI * 2 - Math.PI / 2;
              return <button type="button" key={skill.name} aria-label={skill.name} aria-pressed={selected === index} onClick={() => { setSelected(index); setItem(""); }}
                style={{ left: `${50 + 38 * Math.cos(angle)}%`, top: `${50 + 38 * Math.sin(angle)}%`, transform: `translate(-50%, -50%) rotate(${-rotation}deg)` }}>{index + 1}</button>;
            })}
          </div>
          <div className="constellation-controls"><button type="button" className="icon-button" onClick={() => setRotation((angle) => angle - 30)} aria-label="Rotate constellation left"><RotateCcw size={16} /></button><button type="button" className="icon-button rotate-right" onClick={() => setRotation((angle) => angle + 30)} aria-label="Rotate constellation right"><RotateCcw size={16} /></button></div>
        </div>
        <div className="skill-panel">
          <div className="tags skill-categories">{skills.map((entry, index) => <button key={entry.name} type="button" aria-pressed={selected === index} onClick={() => { setSelected(index); setItem(""); }}>{entry.name}</button>)}</div>
          <h3>{current.name}</h3><div className="tags">{current.items.map((entry) => <button key={entry} type="button" aria-pressed={item === entry} onClick={() => setItem(entry)}>{entry}</button>)}</div>
          <div className="related" aria-live="polite"><p>{related ? item ? `Work using ${item}` : "Related work" : `Project links for ${item} are pending.`}</p>{related?.map((entry) => <a href={`#${slug(entry)}`} key={entry}>{entry}<ArrowRight size={14} /></a>)}</div>
        </div>
      </div>
    </div>
  </section>;
}

const hobbies = [
  { title: "Gym", icon: Dumbbell, description: "Fitness, discipline and consistency." },
  { title: "Swimming", icon: Waves, description: "Endurance, movement and focus." },
  { title: "Singing", icon: AudioLines, description: "Music and creative expression." },
  { title: "Photography", icon: Camera, description: "Capturing perspectives and observing details." },
  { title: "Yoga", icon: Orbit, description: "Balance, mindfulness and discipline." },
];

export function Milestones() {
  const [hobby, setHobby] = useState(0);
  return <>
    <section id="achievements" className="section shell">
      <Reveal><SectionHead label="ACHIEVEMENTS" title="Milestones" /></Reveal>
      <div className="milestone-grid">{achievements.map(([headline, detail]) => <article key={detail} className="milestone"><Award size={21} /><strong>{headline}</strong><p>{detail}</p></article>)}</div>
    </section>
    <section id="interests" className="section section-tinted">
      <div className="shell">
        <Reveal><SectionHead label="INTERESTS" title="Beyond the Code" body="Technology is only one part of who I am." /></Reveal>
        <div className="hobby-grid">{hobbies.map(({ title, icon: Icon }, index) => <button type="button" className="identity-card hobby-card" aria-pressed={hobby === index} key={title} onClick={() => setHobby(index)}><div className="identity-icon"><Icon size={30} strokeWidth={1.4} /></div><span>{title}</span></button>)}</div>
        <div className="identity-detail" aria-live="polite"><strong>{hobbies[hobby].title}</strong><p>{hobbies[hobby].description}</p></div>
        <div className="medal"><Award size={22} /><span><strong>Silver Medalist</strong> · Inter-Hall Yoga General Championship, IIT Kharagpur</span></div>
      </div>
    </section>
  </>;
}
