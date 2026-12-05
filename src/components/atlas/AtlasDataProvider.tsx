"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { getPortfolioData, type PortfolioData } from "@/lib/portfolio-data";
import AtlasLoader from "./AtlasLoader";
import FieldGuide from "./FieldGuide";
import styles from "./AtlasDataProvider.module.css";

const DataContext = createContext<PortfolioData | null>(null);
const LoadContext = createContext<{ loading: boolean; retry: () => void } | null>(null);

export function useAtlasData() {
  const data = useContext(DataContext);
  if (!data) throw new Error("Portfolio content must be rendered inside AtlasDataProvider");
  return data;
}

export function useAtlasLoad() {
  const state = useContext(LoadContext);
  if (!state) throw new Error("Portfolio content must be rendered inside AtlasDataProvider");
  return state;
}

export default function AtlasDataProvider({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<PortfolioData | null>(null);
  const [phase, setPhase] = useState<"reading" | "leaving" | "ready">("reading");
  const [completed, setCompleted] = useState(0);
  const focusAfterRead = useRef(false);
  const retryButton = useRef<HTMLButtonElement>(null);
  const retry = useCallback(() => {
    focusAfterRead.current = true;
    setCompleted(0);
    setPhase("reading");
    setAttempt(count => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = performance.now();
    let revealTimer: ReturnType<typeof setTimeout>;
    let exitTimer: ReturnType<typeof setTimeout>;
    async function read() {
      const next = await getPortfolioData(controller.signal, count => {
        if (!controller.signal.aborted) setCompleted(count);
      }, { includeServices: false });
      if (controller.signal.aborted) return;
      // Give the first scan time to resolve visually without stretching slow reads.
      revealTimer = setTimeout(() => {
        setData(next);
        setPhase("leaving");
        exitTimer = setTimeout(() => setPhase("ready"), reduced ? 0 : 800);
      }, reduced ? 0 : Math.max(0, 1000 - (performance.now() - started)));
    }
    void read().catch(() => {
      if (controller.signal.aborted) return;
      setData({ projects: [], roles: [], services: [], testimonials: [], unavailable: ["projects", "roles", "testimonials"] });
      setPhase("ready");
    });
    return () => {
      controller.abort();
      clearTimeout(revealTimer);
      clearTimeout(exitTimer);
    };
  }, [attempt]);

  useEffect(() => {
    if (phase !== "ready") {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = previous; };
    }
    // On direct fragment links the target did not exist when the browser first navigated.
    const id = window.location.hash.slice(1);
    if (!focusAfterRead.current && id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    if (focusAfterRead.current) {
      focusAfterRead.current = false;
      const target = retryButton.current ?? document.querySelector<HTMLElement>("main, h1");
      if (target && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target?.focus({ preventScroll: true });
    }
  }, [phase]);

  return (
    <LoadContext.Provider value={{ loading: phase !== "ready", retry }}>
      {data && <DataContext.Provider value={data}>
        <div inert={phase !== "ready" ? true : undefined} className={styles.content}>
          {data.unavailable.length > 0 && <aside className={styles.notice} aria-label="Portfolio connection">
            <span className={styles.indicator} />
            <span>{data.unavailable.length === 3 ? "This browser couldn’t reach the portfolio database." : "Some portfolio sections couldn’t load."}</span>
            <button type="button" ref={retryButton} onClick={retry}><RefreshCw size={13} aria-hidden="true" /> Retry</button>
          </aside>}
          <FieldGuide projects={data.projects} hasRoles={data.roles.length > 0}>{children}</FieldGuide>
        </div>
      </DataContext.Provider>}
      <div inert={phase !== "ready" ? true : undefined}>{footer}</div>
      {phase !== "ready" && <AtlasLoader completed={completed} total={3} leaving={phase === "leaving"} />}
      <noscript><style>{'[data-atlas-loader]{display:none}'}</style><p>This portfolio reads its project files from Firebase. Enable JavaScript to explore the atlas, or email <a href="mailto:sparshshandilya123@gmail.com">Sparsh</a>.</p></noscript>
    </LoadContext.Provider>
  );
}
