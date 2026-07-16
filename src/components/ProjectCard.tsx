"use client";

import Image from "next/image";
import { FaGithub } from "react-icons/fa";
import { FiExternalLink } from "react-icons/fi";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { ProjectItem } from "@/types/firebaseTypes";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import DynamicIcon from "@/components/DynamicIcon";

export default function ProjectCard({
  image1,
  image2,
  title,
  desc,
  skills,
  links,
  type = "web",
}: Omit<ProjectItem, "id">) {
  const cardRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!cardRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const badges = gsap.utils.toArray<HTMLDivElement>(".skill-badge");

      // Image clip-path reveal
      if (imageContainerRef.current) {
        gsap.fromTo(
          imageContainerRef.current,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.4,
            ease: "power2.out",
            scrollTrigger: {
              trigger: imageContainerRef.current,
              start: "top 85%",
              once: true,
            },
          }
        );
      }

      // Skill badges stagger
      if (badges.length > 0) {
        gsap.from(badges, {
          opacity: 0,
          scale: 0.8,
          y: 15,
          stagger: 0.06,
          duration: 0.35,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 80%",
            once: true,
          },
        });
      }
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={cardRef}
      className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12"
    >
      {/* Image */}
      <div className="w-full lg:w-[700px] flex-shrink-0 flex justify-center items-center">
        <div
          ref={imageContainerRef}
          className={`group relative overflow-hidden cursor-pointer rounded-2xl p-2 border border-white/[0.04] hover:border-accent/20 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,255,153,0.06)]
          ${
            type === "mobile"
              ? "w-full max-w-[280px] sm:max-w-[300px] h-[500px] sm:h-[580px] mx-auto"
              : "w-full h-[350px] sm:h-[400px] lg:h-[450px]"
          }`}
        >
          <Image
            width={1000}
            height={1000}
            src={image1}
            alt={title}
            className="aspect-auto h-full w-full object-cover rounded-xl group-hover:opacity-0 transition-opacity duration-500"
          />
          <Image
            width={1000}
            height={1000}
            src={image2}
            alt={title}
            className="absolute top-2 left-2 right-2 bottom-2 w-[calc(100%-1rem)] h-[calc(100%-1rem)] object-cover rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-[1.02] transition-transform"
          />
          <div className="absolute w-full top-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
        </div>
      </div>

      {/* Text content */}
      <div className="w-full flex-1 min-w-0 flex flex-col">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
          <h3 className="text-3xl font-semibold">{title}</h3>
          <div className="flex gap-4">
            {links?.githubUrl && (
              <Link
                href={links.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link flex items-center gap-1 text-white/40 hover:text-accent transition-colors duration-200"
              >
                <FaGithub className="w-4 h-4" />
                <span className="text-sm relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-accent after:transition-all after:duration-300 group-hover/link:after:w-full">
                  GitHub
                </span>
              </Link>
            )}
            {links?.liveUrl && (
              <Link
                href={links.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link flex items-center gap-1 text-white/40 hover:text-accent transition-colors duration-200"
              >
                <FiExternalLink className="w-4 h-4" />
                <span className="text-sm relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-accent after:transition-all after:duration-300 group-hover/link:after:w-full">
                  Live
                </span>
              </Link>
            )}
          </div>
        </div>
        <p className="text-base text-white/50 leading-relaxed">{desc}</p>

        {/* Divider */}
        <div className="w-full h-[1px] bg-gradient-to-r from-accent/20 via-white/5 to-transparent my-5" />

        <div className="w-full flex gap-3 flex-wrap">
          {skills?.map((skill, index) => (
            <SkillCard key={index} {...skill} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SkillCard({ text, icon }: { text: string; icon: string }) {
  return (
    <div className="skill-badge px-3 py-2 rounded-lg border border-white/[0.06] bg-secondary/50 flex items-center gap-2 cursor-default hover:border-accent/40 hover:shadow-[0_0_12px_rgba(0,255,153,0.08)] hover:text-accent transition-all duration-200 ease-in-out">
      <DynamicIcon iconName={icon} />
      <span className="text-sm">{text}</span>
    </div>
  );
}