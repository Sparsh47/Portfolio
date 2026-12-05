"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Github, Map, X } from "lucide-react";

const sections = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "game", label: "Play" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export default function AtlasNavigation() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    let frame = 0;
    function update() {
      const threshold = Math.min(innerHeight * 0.35, 220);
      const last = targets.filter(el => el.getBoundingClientRect().top <= threshold).pop();
      const scrollRange = document.documentElement.scrollHeight - innerHeight;
      const progress = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
      header.current?.style.setProperty("--read-progress", String(progress));
      const atEnd = window.scrollY >= scrollRange - 4;
      setActive(atEnd ? "contact" : (last?.id ?? "home"));
      frame = 0;
    }
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window)) return;
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.remove("atlas-reveal-pending");
          reveal.unobserve(target);
        }
      }
    }, { rootMargin: "0px 0px 6% 0px" });
    const candidates = document.querySelectorAll("[data-reveal], main section h2");
    const pending = Array.from(candidates).filter(el =>
      !el.parentElement?.closest("[data-reveal]") && el.getBoundingClientRect().top >= innerHeight
    );
    for (const el of pending) {
      el.classList.add("atlas-reveal", "atlas-reveal-pending");
      reveal.observe(el);
    }
    function showAll() {
      reveal.disconnect();
      pending.forEach(el => el.classList.remove("atlas-reveal", "atlas-reveal-pending"));
    }
    motion.addEventListener("change", showAll);
    return () => {
      showAll();
      motion.removeEventListener("change", showAll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const compact = window.matchMedia("(max-width: 860px), (pointer: coarse) and (orientation: landscape) and (max-height: 500px)");
    const close = () => menu.current?.close();
    const resize = () => { if (!compact.matches) close(); };
    resize();
    compact.addEventListener("change", resize);
    window.addEventListener("hashchange", close);
    return () => {
      compact.removeEventListener("change", resize);
      window.removeEventListener("hashchange", close);
    };
  }, [open]);

  const links = sections.map(({ id, label }) => (
    <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => menu.current?.close()}>
      {label}<ArrowUpRight className="nav-direction" size={20} aria-hidden="true" />
    </a>
  ));

  return (
    <header className="atlas-header" ref={header}>
      <div className="atlas-shell atlas-header-inner">
        <a href="#home" aria-label="Sparsh Shandilya, home" className="atlas-brand">
          <span aria-hidden="true" className="atlas-brand-mark" />sparsh<span className="atlas-brand-domain">.dev</span>
        </a>
        <button type="button" className="atlas-menu-toggle" aria-haspopup="dialog" aria-expanded={open} aria-controls="atlas-menu" aria-label="Open navigation"
          onClick={event => {
            event.currentTarget.focus({ preventScroll: true });
            menu.current?.showModal();
            setOpen(true);
          }}>
          <Map size={17} aria-hidden="true" /><span>Index</span>
        </button>
        <nav className="atlas-nav" aria-label="Main navigation">{links}</nav>
        <a className="work-status" aria-label="Sparsh on GitHub" href="https://github.com/Sparsh47" target="_blank" rel="noreferrer"><Github size={13} aria-hidden="true" /><span className="github-label">GitHub</span><ArrowUpRight size={11} aria-hidden="true" /></a>
      </div>
      <dialog ref={menu} id="atlas-menu" className="atlas-menu-dialog" aria-labelledby="atlas-menu-title" onClose={event => setOpen(event.currentTarget.open)}>
        <div className="atlas-menu-bar">
          <h2 id="atlas-menu-title"><Map size={20} aria-hidden="true" />Index</h2>
          <button type="button" className="atlas-menu-toggle" aria-label="Close navigation" onClick={() => menu.current?.close()}>
            <X size={18} aria-hidden="true" />Close
          </button>
        </div>
        <nav className="atlas-menu-links" aria-label="Main navigation">{links}</nav>
      </dialog>
    </header>
  );
}
