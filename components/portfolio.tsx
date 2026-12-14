"use client";

import { ArrowDown, ArrowUp, ArrowUpRight, Download, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "../app/content";
import { About, Experience, Milestones, Projects, Skills } from "./sections";
import { HeroOrbit, Reveal } from "./visuals";
import { Passage, WalkthroughHeader } from "./walkthrough";

function Resume({ url }: { url?: string }) {
  return url ? <a href={url} className="button button-outline" download><Download size={17} /> Download Resume</a>
    : <button type="button" className="button button-outline" title="Résumé file pending" disabled><Download size={17} /> Download Resume</button>;
}

export function Portfolio({ portrait, localResume }: { portrait?: string; localResume?: string }) {
  const resume = localResume || profile.resume;

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <WalkthroughHeader />
    <main id="main" className="walkthrough">
      <section id="top" className="hero">
        <div className="shell hero-inner">
          <div className="hero-heading">
            <div className="hero-status"><i /> IIT KHARAGPUR <span>/</span> B.TECH ’27</div>
            <h1><span><b>KRISH</b></span> <span><b>SAHU<span className="hero-period">.</span></b></span></h1>
          </div>
          <HeroOrbit portrait={portrait} />
          <div className="hero-summary">
            <p className="hero-role">Software Engineer <i /> Full-Stack Developer <i /> AI Enthusiast</p>
            <p className="hero-intro">I build scalable software systems, intelligent applications and technology-driven experiences.</p>
            <div className="actions hero-actions"><a className="button button-primary" href="#work">Explore My Work <ArrowDown size={18} /></a><Resume url={resume} /></div>
          </div>
          <div className="hero-bottom">
            <a className="hero-scroll" href="#work"><span className="scroll-track" aria-hidden="true" /> Scroll to explore</a>
            <div className="hero-socials"><a href={profile.github} aria-label="GitHub profile"><Github size={18} /></a><a href={profile.linkedin} aria-label="LinkedIn profile"><Linkedin size={18} /></a></div>
          </div>
        </div>
      </section>
      <div className="metrics">
        <div className="shell metrics-inner">
          <div><strong>750<span>+</span></strong><p>DSA PROBLEMS SOLVED</p></div>
          <div><strong>750<span>+</span></strong><p>ERP TENANTS SUPPORTED</p></div>
          <div><strong>21M</strong><p>ROWS IN OPTIMIZED LOOKUP</p></div>
          <div><strong>15<span>s</span></strong><p>OPTIMIZED LOOKUP TIME</p></div>
        </div>
      </div>
      <Passage to="work" label="The project gallery" />
      <Projects />
      <Passage to="about" label="Meet Krish" />
      <div className="about-room">
        <About portrait={portrait} />
        <Experience />
        <Milestones />
      </div>
      <Passage to="skills" label="Explore the stack" />
      <Skills />
      <Passage to="contact" label="Get in touch" />
      <section id="contact" className="section contact"><div className="contact-door" aria-hidden="true" />
        <Reveal><div className="shell contact-inner"><p className="eyebrow"><span /> CONTACT</p>
          <h2>Let’s Build Something <em>Meaningful.</em></h2>
          <p>I’m interested in ambitious engineering problems and opportunities to collaborate.</p>
          <div className="actions contact-actions">
            <a href={profile.linkedin} className="button button-primary"><Linkedin size={17} /> LinkedIn <ArrowUpRight size={15} /></a>
            <a href={profile.github} className="button button-outline"><Github size={17} /> GitHub <ArrowUpRight size={15} /></a>
            {profile.email && <a className="button button-outline" href={`mailto:${profile.email}`}><Mail size={17} /> Email</a>}
            <Resume url={resume} />
          </div>
        </div></Reveal>
      </section>
    </main>
    <footer className="site-footer"><div className="shell"><a className="brand" href="#top"><span className="brand-icon">KS<span>.</span></span><span>KRISH SAHU</span></a><a className="back-top" href="#top">Back to the entrance <ArrowUp size={15} /></a></div></footer>
  </>;
}
