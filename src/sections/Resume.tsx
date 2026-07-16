"use client";

import { useEffect, useLayoutEffect, useRef, useState, useMemo } from "react";
import { fetchExp } from "@/lib/utils";
import { WorkItem } from "@/types/firebaseTypes";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const Resume = () => {
  const [workEx, setWorkEx] = useState<WorkItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const data = await fetchExp();
      setWorkEx(data);
    })();
  }, []);

  const sorted = useMemo(
    () => [...workEx].sort((a, b) => b.rank - a.rank),
    [workEx]
  );

  useLayoutEffect(() => {
    if (!containerRef.current || sorted.length === 0) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      /* Title */
      gsap.from(".resume-title-group", {
        scrollTrigger: {
          trigger: ".resume-title-group",
          start: "top 88%",
          once: true,
        },
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
      });

      /* Timeline vertical line — draw downward */
      gsap.from(".timeline-line", {
        scrollTrigger: {
          trigger: ".timeline-line",
          start: "top 80%",
          once: true,
        },
        scaleY: 0,
        transformOrigin: "top center",
        duration: 1.4,
        ease: "power3.out",
      });

      /* Timeline nodes — pop in */
      gsap.from(".tl-node", {
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top 80%",
          once: true,
        },
        scale: 0,
        opacity: 0,
        duration: 0.5,
        stagger: 0.2,
        ease: "back.out(3)",
      });

      /* Cards — slide in from alternating sides */
      document.querySelectorAll(".tl-card").forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: { trigger: card, start: "top 88%", once: true },
          x: i % 2 === 0 ? -50 : 50,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
        });
      });

      /* Connector lines — draw in */
      gsap.from(".tl-connector", {
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top 80%",
          once: true,
        },
        scaleX: 0,
        opacity: 0,
        duration: 0.5,
        stagger: 0.2,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, [sorted]);

  return (
    <div
      ref={containerRef}
      className="bg-background w-full min-h-screen text-white py-20 px-5 md:px-10 lg:px-20 flex flex-col items-center"
    >
      {/* ── Header ──────────────────────────────────────── */}
      <div className="resume-title-group text-center mb-16 md:mb-20">
        <p className="text-accent text-xs md:text-sm uppercase tracking-[0.3em] font-semibold mb-3">
          Career Path
        </p>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold">
          My <span className="text-accent">Experience</span>
        </h2>
        <div className="mt-4 mx-auto w-16 h-1 rounded-full bg-accent/70" />
        <p className="mt-6 text-white/50 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          A journey through the roles and projects that have shaped my expertise
          in building modern, high-performance web applications.
        </p>
      </div>

      {/* ── Timeline ────────────────────────────────────── */}
      {sorted.length > 0 && (
        <div ref={timelineRef} className="relative w-full max-w-5xl">
          {/* Vertical line */}
          <div className="timeline-line absolute left-4 md:left-1/2 md:-translate-x-[1px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-accent via-accent/30 to-transparent" />

          {/* Floating energy particles on the line */}
          <div className="absolute left-4 md:left-1/2 md:-translate-x-[3px] top-0 bottom-0 w-[6px] pointer-events-none overflow-hidden">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="absolute w-[6px] h-[6px] rounded-full bg-accent/60 blur-[1px]"
                style={{
                  animation: `particleFall ${3 + i * 1.5}s linear infinite`,
                  animationDelay: `${i * 1}s`,
                }}
              />
            ))}
          </div>

          <div className="flex flex-col gap-0">
            {sorted.map((exp, i) => {
              const isLeft = i % 2 === 0;

              return (
                <div
                  key={exp.id}
                  className="relative flex items-center min-h-[200px] md:min-h-[220px]"
                >
                  {/* ── Node on the timeline ── */}
                  <div className="tl-node absolute left-4 md:left-1/2 -translate-x-1/2 z-10 flex items-center justify-center">
                    {/* Outer ripple */}
                    <div
                      className="absolute w-10 h-10 rounded-full border border-accent/20"
                      style={{
                        animation: "ripple 3s ease-out infinite",
                        animationDelay: `${i * 0.5}s`,
                      }}
                    />
                    {/* Inner glowing dot */}
                    <div className="w-4 h-4 rounded-full bg-accent shadow-[0_0_12px_rgba(0,255,153,0.6)] border-2 border-background" />
                  </div>

                  {/* ── Connector line from node to card ── */}
                  <div
                    className={`tl-connector hidden md:block absolute top-1/2 h-[1px] w-[calc(50%-60px)] bg-gradient-to-r ${
                      isLeft
                        ? "right-1/2 mr-[20px] from-accent/5 to-accent/30"
                        : "left-1/2 ml-[20px] from-accent/30 to-accent/5"
                    }`}
                    style={{
                      transformOrigin: isLeft ? "right center" : "left center",
                    }}
                  />

                  {/* ── Card ── */}
                  <div
                    className={`tl-card w-[calc(100%-3.5rem)] md:w-[calc(50%-50px)] ${
                      isLeft
                        ? "ml-12 md:ml-0 md:mr-auto"
                        : "ml-12 md:ml-auto md:mr-0"
                    }`}
                  >
                    <div className="group relative bg-secondary/70 backdrop-blur-sm rounded-2xl p-5 md:p-7 border border-white/[0.04] hover:border-accent/30 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,255,153,0.07)]">
                      {/* Accent top-bar */}
                      <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

                      {/* Number badge */}
                      <span className="absolute -top-3 right-5 text-[10px] font-bold tracking-widest text-accent/60 bg-background px-2 py-0.5 rounded-full border border-accent/20">
                        0{i + 1}
                      </span>

                      {/* Date pill */}
                      <span className="inline-block text-accent text-xs font-semibold tracking-wide px-3 py-1 mb-3 rounded-full border border-accent/20 bg-accent/[0.06]">
                        {exp.date}
                      </span>

                      {/* Role */}
                      <h4 className="text-lg md:text-xl lg:text-2xl font-bold leading-tight group-hover:text-accent transition-colors duration-300">
                        {exp.role}
                      </h4>

                      {/* Company */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent/60 group-hover:bg-accent transition-colors duration-300" />
                        <p className="text-white/50 text-sm group-hover:text-white/70 transition-colors duration-300">
                          {exp.company}
                        </p>
                      </div>

                      {/* Decorative corner glow on hover */}
                      <div className="absolute -bottom-1 -right-1 w-20 h-20 rounded-full bg-accent/[0.03] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* End dot */}
          <div className="absolute left-4 md:left-1/2 -translate-x-1/2 bottom-0 w-2 h-2 rounded-full bg-accent/30" />
        </div>
      )}

      {/* Loading state */}
      {sorted.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20">
          <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          <p className="text-white/40 text-sm">Loading experience…</p>
        </div>
      )}
    </div>
  );
};

export default Resume;
