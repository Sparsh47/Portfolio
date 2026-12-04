"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const sections = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export default function AtlasNavigation() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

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
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("atlas-entered");
          reveal.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -3% 0px" });
    document.querySelectorAll("[data-reveal], #work h2, #about h2, #experience h2, #testimonials h2, #contact h2").forEach(el => reveal.observe(el));
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      cancelAnimationFrame(frame);
      reveal.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); menuButton.current?.focus(); }
    }
    const outside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 861px)");
    const resize = () => { if (wide.matches) setOpen(false); };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    wide.addEventListener("change", resize);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      wide.removeEventListener("change", resize);
    };
  }, [open]);

  return (
    <header className="atlas-header" ref={header}>
      <div className="atlas-shell atlas-header-inner">
        <a href="#home" aria-label="Sparsh Shandilya, home" className="atlas-brand" onClick={() => setOpen(false)}>
          <span aria-hidden="true" className="atlas-brand-mark" />sparsh<span className="atlas-brand-domain">.dev</span>
        </a>
        <button className="atlas-menu-toggle" ref={menuButton} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="atlas-nav" aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        <nav className={`atlas-nav ${open ? "is-open" : ""}`} id="atlas-nav" aria-label="Main navigation">
          {sections.map(({ id, label }) => <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <a className="work-status" href="#contact"><i aria-hidden="true" />Available for work</a>
      </div>
    </header>
  );
}
