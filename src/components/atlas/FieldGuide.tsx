"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, CornerDownRight, RotateCcw, Square, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import type { Project } from "@/lib/portfolio-data";
import styles from "./FieldGuide.module.css";

const GuideContext = createContext<((event?: MouseEvent<HTMLButtonElement>) => void) | null>(null);
const portrait = "/pip-field-guide.webp";
const suggestions = [
  "What has Sparsh built?",
  "What tools does he use?",
  "How can I contact Sparsh?",
];

type Destination = { label: string; href: string };
type Turn = {
  id: number;
  question: string;
  state: "sending" | "answered" | "failed" | "stopped";
  answer?: string;
  context?: string;
  link?: Destination;
};

function internalDestination(link?: Destination) {
  if (!link || typeof link.href !== "string" || typeof link.label !== "string" || !link.label.trim()) return;
  if (!link.href.startsWith("/") || link.href.startsWith("//") || /[\\\s]/.test(link.href)) return;
  return link;
}

export function useOpenFieldGuide() {
  const open = useContext(GuideContext);
  if (!open) throw new Error("A field guide launcher must be inside FieldGuide");
  return open;
}

export function GuideEncounter() {
  const open = useOpenFieldGuide();
  return (
    <button type="button" id="guide-encounter" className={styles.encounter}
      onClick={open} aria-label="Meet Pip, open the field guide" aria-haspopup="dialog"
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
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const modal = useRef<HTMLDialogElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const latestReply = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(0);

  const stopRequest = useCallback(() => {
    if (!request.current) return;
    request.current.abort();
    request.current = null;
    setTurns(previous => previous.map(turn => turn.state === "sending" ? { ...turn, state: "stopped" } : turn));
  }, []);

  const close = useCallback((restoreFocus: boolean) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = undefined;
    stopRequest();
    modal.current?.close();
    setOpen(false);
    setLeaving(false);
    if (restoreFocus && returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
  }, [stopRequest]);

  const dismiss = useCallback(() => {
    if (closeTimer.current) return;
    stopRequest();
    setLeaving(true);
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250;
    closeTimer.current = setTimeout(() => close(true), duration);
  }, [stopRequest, close]);

  const show = useCallback((event?: MouseEvent<HTMLButtonElement>) => {
    returnFocus.current = event?.currentTarget ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setOpen(true);
  }, []);

  useEffect(() => {
    const target = document.getElementById("guide-encounter");
    if (!target || !("IntersectionObserver" in window)) { setEncounterVisible(false); return; }
    const observer = new IntersectionObserver(([entry]) => setEncounterVisible(entry.isIntersecting), { threshold: .18 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const dialog = modal.current;
    if (!open || !dialog) return;
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";

    // Mobile keyboards can shrink the visual viewport without resizing the layout viewport.
    const viewport = window.visualViewport;
    const fitViewport = () => {
      if (!viewport) return;
      dialog.style.setProperty("--visible-height", `${viewport.height}px`);
      dialog.style.setProperty("--visible-width", `${viewport.width}px`);
      dialog.style.setProperty("--viewport-right", `${Math.max(0, innerWidth - viewport.width - viewport.offsetLeft)}px`);
      const keyboardInset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      dialog.style.setProperty("--keyboard-inset", `${keyboardInset}px`);
    };
    fitViewport();
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    return () => {
      root.style.overflow = overflow;
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
    };
  }, [open]);

  useEffect(() => {
    const container = transcript.current;
    if (!open || !turns.length || !container || !follow.current) return;
    const reply = latestReply.current;
    if (turns[turns.length - 1].state === "sending" || !reply) {
      container.scrollTop = container.scrollHeight;
    } else {
      // Keep the beginning of a long reply in view when the keyboard leaves little space.
      const top = reply.getBoundingClientRect().top - container.getBoundingClientRect().top;
      container.scrollTop += top - 12;
    }
  }, [open, turns]);

  useEffect(() => () => {
    clearTimeout(closeTimer.current);
    request.current?.abort();
    request.current = null;
  }, []);

  async function ask(value: string, retryId?: number) {
    const question = value.trim();
    if (!question || question.length > 320 || request.current || leaving) return;
    const controller = new AbortController();
    request.current = controller;
    follow.current = true;
    const id = retryId ?? nextId.current++;
    const previousReply = [...turns].reverse().find(turn => turn.state === "answered");
    const pending: Turn = { id, question, state: "sending" };
    setTurns(previous => retryId === undefined
      ? [...previous.slice(-29), pending]
      : previous.map(turn => turn.id === retryId ? pending : turn));
    if (retryId === undefined && value === draft) setDraft("");
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    const update = (result: Partial<Turn>) => {
      if (request.current === controller) {
        setTurns(previous => previous.map(turn => turn.id === id ? { ...turn, ...result } : turn));
      }
    };
    try {
      const response = await fetch("/api/pip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, context: previousReply?.context }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || typeof data?.answer !== "string" || !data.answer.trim()) {
        throw new Error(typeof data?.error === "string" ? data.error : "Pip couldn’t get a reply. Please try again.");
      }
      update({ state: "answered", answer: data.answer, link: internalDestination(data.link), context: typeof data.context === "string" ? data.context : undefined });
    } catch (error) {
      const message = controller.signal.aborted
        ? "That reply took too long. Please try again."
        : error instanceof TypeError || error instanceof SyntaxError
          ? "Pip couldn’t connect. Check your connection and try again."
          : error instanceof Error ? error.message : "Pip couldn’t get a reply.";
      update({ state: "failed", answer: message });
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  }

  const project = projects.find(item => item.title);
  const stops = [
    ...(project ? [{ href: `/projects/${encodeURIComponent(project.id)}`, label: project.title, accessibleLabel: `Project file ${project.title}` }] : []),
    ...(hasRoles ? [{ href: "/#experience", label: "Experience", accessibleLabel: "Explore the experience" }] : []),
    { href: "/#game", label: "Play Signal Trail", accessibleLabel: "Play Signal Trail" },
    { href: "/#contact", label: "Contact", accessibleLabel: "Get in touch with Sparsh" },
  ];
  const pending = turns.some(turn => turn.state === "sending");

  return <GuideContext.Provider value={show}>
    {children}
    {!encounterVisible && <div className={styles.dock}><button type="button" className={styles.beacon} aria-label="Open Pip’s field guide" aria-haspopup="dialog" onClick={show}>
      <Image src={portrait} width={52} height={52} alt="" /><span>Ask Pip</span>
    </button></div>}
    {open && (
      <dialog ref={modal} className={styles.dialog} data-leaving={leaving || undefined} aria-labelledby="pip-heading"
        onCancel={event => { event.preventDefault(); dismiss(); }} onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
        <div className={styles.panel}>
          <header className={styles.chatHeader}>
            <span className={styles.avatar}><Image src={portrait} width={64} height={64} alt="" /></span>
            <div><p>Atlas field guide</p><h2 id="pip-heading">Chat with Pip<span>.</span></h2></div>
            <button type="button" onClick={dismiss} aria-label="Close field guide" autoFocus><X size={18} aria-hidden="true" /></button>
          </header>
          <div className={styles.scrollArea} ref={transcript}
            onScroll={event => {
              const area = event.currentTarget;
              follow.current = area.scrollHeight - area.scrollTop - area.clientHeight < 48;
            }} tabIndex={0} role="region" aria-label="Conversation with Pip">
            <p className={styles.welcome}>Hi, I’m Pip! Ask me about Sparsh’s projects, his toolkit, or how to get in touch.</p>
            <div className={styles.suggestions} role="group" aria-label="Suggested questions">
              {suggestions.map(question => (
                <button type="button" key={question} disabled={pending} onClick={() => void ask(question)}>
                  {question}<CornerDownRight size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
            <nav aria-label="Field guide destinations" className={styles.destinations}>
              {stops.map(stop => <Link key={stop.href} href={stop.href} aria-label={stop.accessibleLabel} onClick={() => close(false)}>
                <span>{stop.label}</span><ArrowUpRight size={12} aria-hidden="true" />
              </Link>)}
            </nav>
            <div role="log" aria-label="Chat messages" aria-live="polite" aria-relevant="additions text" className={styles.messages}>
              {turns.map((turn, index) => (
                <div key={turn.id} className={styles.turn}>
                  <div className={styles.userMessage}><b>You</b><p>{turn.question}</p></div>
                  <div className={styles.reply} ref={index === turns.length - 1 ? latestReply : undefined}>
                    <b>Pip</b>
                    {turn.state === "sending" ? (
                      <p className={styles.thinking}>Finding an answer<span aria-hidden="true">•••</span></p>
                    ) : (
                      <>
                        <p>{turn.state === "stopped" ? "Reply stopped." : turn.answer}</p>
                        {turn.link && <Link href={turn.link.href} className={styles.answerLink} onClick={() => close(false)}>
                          {turn.link.label}<ArrowUpRight size={14} aria-hidden="true" />
                        </Link>}
                        {(turn.state === "failed" || turn.state === "stopped") && index === turns.length - 1 && (
                          <button type="button" className={styles.retry} onClick={() => void ask(turn.question, turn.id)}>
                            <RotateCcw size={13} aria-hidden="true" /> Try again
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <form className={styles.composer} onSubmit={event => { event.preventDefault(); void ask(draft); }}>
            <input aria-label="Your question for Pip" placeholder="Ask Pip a question…" maxLength={320}
              value={draft} onChange={event => setDraft(event.target.value)} autoComplete="off" enterKeyHint="send" />
            {pending
              ? <button type="button" onClick={stopRequest} aria-label="Stop reply"><Square size={14} fill="currentColor" /></button>
              : <button type="submit" disabled={!draft.trim()} aria-label="Send question"><ArrowUp size={18} /></button>}
          </form>
        </div>
      </dialog>
    )}
  </GuideContext.Provider>;
}
