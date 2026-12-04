"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Compass, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Project } from "@/lib/portfolio-data";
import styles from "./FieldGuide.module.css";

const GuideContext = createContext<(() => void) | null>(null);
const portrait = "/pip-field-guide.webp";

export function GuideEncounter() {
  const open = useContext(GuideContext);
  return (
    <button type="button" id="guide-encounter" className={styles.encounter}
      onClick={open ?? undefined} aria-label="Meet Pip, open the field guide" aria-haspopup="dialog"
      onPointerMove={event => {
        if (event.pointerType !== "mouse") return;
        const button = event.currentTarget;
        const bounds = button.getBoundingClientRect();
        button.style.setProperty("--lean", `${((event.clientX - bounds.left) / bounds.width - .5) * 11}deg`);
      }}
      onPointerLeave={event => event.currentTarget.style.removeProperty("--lean")}>
      <Image src={portrait} width={230} height={230} sizes="(max-width: 680px) 110px, 190px" alt="" className={styles.robot} />
      <span className={styles.nameplate}><i /> Meet Pip <ArrowUpRight size={12} /></span>
    </button>
  );
}

export default function FieldGuide({ children, projects, hasRoles }: { children: ReactNode; projects: Project[]; hasRoles: boolean }) {
  const pathname = usePathname();
  const [encounterVisible, setEncounterVisible] = useState(pathname === "/");
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dismiss = useCallback(() => {
    if (closeTimer.current) return;
    setLeaving(true);
    closeTimer.current = setTimeout(() => {
      modal.current?.close();
      setOpen(false);
      setLeaving(false);
      closeTimer.current = undefined;
      if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 290);
  }, []);
  const show = useCallback(() => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }, []);
  useEffect(() => {
    const target = document.getElementById("guide-encounter");
    if (!target) { setEncounterVisible(false); return; }
    const observer = new IntersectionObserver(([entry]) => setEncounterVisible(entry.isIntersecting), { threshold: .18 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [pathname]);
  useEffect(() => {
    if (open && !modal.current?.open) modal.current?.showModal();
  }, [open]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const project = projects.find(item => item.title);
  const stops = [
    ...(project ? [{ href: `/projects/${encodeURIComponent(project.id)}`, label: project.title, kind: "Project file" }] : []),
    ...(hasRoles ? [{ href: "/#experience", label: "Explore the experience", kind: "Career" }] : []),
    { href: "/#contact", label: "Get in touch with Sparsh", kind: "Contact" },
  ];
  return <GuideContext.Provider value={show}>
    {children}
    {!encounterVisible && <button type="button" className={styles.beacon} aria-label="Open Pip’s field guide" aria-haspopup="dialog" onClick={show}>
      <Image src={portrait} width={52} height={52} alt="" /><span>Field guide</span>
    </button>}
    {open && <dialog ref={modal} className={styles.dialog} data-leaving={leaving || undefined} aria-labelledby="pip-heading"
      onCancel={event => { event.preventDefault(); dismiss(); }} onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className={styles.panel}>
        <header><span><Compass size={14} /> Atlas field guide</span>
          <button type="button" onClick={dismiss} aria-label="Close field guide" autoFocus><X size={18} /></button>
        </header>
        <div className={styles.greeting}><Image src={portrait} width={90} height={90} alt="Pip, a small orange surveying robot holding a map" />
          <div><h2 id="pip-heading">Hi, I’m Pip<span>.</span></h2><p>Pick a stop. I’ll take you there.</p></div>
        </div>
        <nav aria-label="Field guide destinations">{stops.map(stop => <Link key={stop.href} href={stop.href} onClick={() => {
          clearTimeout(closeTimer.current); closeTimer.current = undefined;
          modal.current?.close(); setOpen(false); setLeaving(false);
        }}>
          <span><small>{stop.kind}</small>{stop.label}</span><ArrowUpRight size={17} />
        </Link>)}</nav>
      </div>
    </dialog>}
  </GuideContext.Provider>;
}
