"use client";

import ProjectCard from "@/components/ProjectCard";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ProjectItem } from "@/types/firebaseTypes";
import { fetchProjects } from "@/lib/utils";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function Projects() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const projects = await fetchProjects();
      setProjects(projects);
    })();
  }, []);

  useLayoutEffect(() => {
    if (!containerRef.current || projects.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Section heading
      gsap.from(".projects-heading", {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 90%",
          once: true,
        },
      });

      // Cards: staggered scale-up
      const cards = gsap.utils.toArray<HTMLElement>(".project-card");
      cards.forEach((card) => {
        gsap.from(card, {
          opacity: 0,
          y: 80,
          scale: 0.95,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [projects]);

  return (
    <section
      ref={containerRef}
      className="w-full min-h-screen flex flex-col items-center justify-center bg-background py-20 px-5"
    >
      <div className="w-full max-w-7xl flex flex-col items-center justify-center text-white gap-12">
        {/* Heading */}
        <div className="projects-heading text-center">
          <p className="text-accent text-xs md:text-sm uppercase tracking-[0.25em] font-semibold mb-3">
            Portfolio
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold">
            My <span className="text-accent">Works</span>
          </h2>
          <div className="mt-4 mx-auto w-16 h-1 rounded-full bg-accent opacity-70" />
          <p className="mt-6 text-white/50 max-w-md mx-auto text-sm md:text-base leading-relaxed">
            Explore a collection of my latest works, showcasing creativity and
            technical expertise in action.
          </p>
        </div>

        <div className="w-full flex flex-col items-center gap-20">
          {projects &&
            projects.map(({ id, ...project }) => (
              <div key={id} className="project-card w-full">
                <ProjectCard {...project} />
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
