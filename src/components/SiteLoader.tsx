"use client";

import React, { FC, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

interface LoaderProps {
  onComplete?: () => void;
}

const Loader: FC<LoaderProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!containerRef.current) return;

    // Check if mobile based on window width
    const isMobile = window.innerWidth < 768;
    
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => onComplete?.(),
      });

      if (isMobile) {
        // --- Simple Mobile Animation ---
        tl.to(".mobile-loader-text", {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power3.out",
        })
          .to(
            ".mobile-loader-progress",
            {
              scaleX: 1,
              duration: 0.8,
              ease: "power2.inOut",
            },
            "-=0.1"
          )
          .to(
            ".mobile-loader-text, .mobile-loader-line-container",
            {
              opacity: 0,
              y: -20,
              duration: 0.3,
              ease: "power2.in",
            },
            "+=0.2"
          )
          .to(containerRef.current, {
            opacity: 0,
            duration: 0.4,
            ease: "power2.inOut",
          });
      } else {
        // --- Highly Animated Desktop Animation ---
        // Setup initial 3D transforms
        gsap.set(".char-wrap", { perspective: 400 });
        gsap.set(".desktop-loader-char", { opacity: 0, y: 50, rotateX: -90 });
        gsap.set(".desktop-accent-dot", { scale: 0, opacity: 0 });
        gsap.set(".desktop-loader-line", { scaleX: 0 });

        // 1. Letters flip in with a stagger
        tl.to(".desktop-loader-char", {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "back.out(1.7)"
        })
        // 2. Accent dot pops in with an elastic bounce
        .to(".desktop-accent-dot", {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: "elastic.out(1, 0.3)"
        }, "-=0.4")
        // 3. Accent dot pulses with a glow
        .to(".desktop-accent-dot", {
          scale: 1.3,
          boxShadow: "0 0 25px rgba(0,255,153,0.8)",
          duration: 0.25,
          yoyo: true,
          repeat: 1
        })
        // 4. Accent lines shoot outwards from the center
        .to(".desktop-loader-line", {
          scaleX: 1,
          opacity: 1,
          duration: 0.5,
          ease: "power3.inOut"
        }, "-=0.2")
        // 5. Everything scales down and fades out quickly
        .to([".desktop-loader-char", ".desktop-accent-dot", ".desktop-loader-line"], {
          opacity: 0,
          scale: 0.8,
          duration: 0.4,
          ease: "power2.in",
          stagger: 0.02
        }, "+=0.3")
        // 6. Cross-fade the container
        .to(containerRef.current, {
          opacity: 0,
          duration: 0.4,
          ease: "power2.inOut"
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-background flex flex-col items-center justify-center z-[100] text-white overflow-hidden"
    >
      {/* --- Mobile View --- */}
      <div className="md:hidden flex flex-col items-center">
        <div className="overflow-hidden mb-6">
          <h1 className="mobile-loader-text text-4xl font-black opacity-0 translate-y-10">
            Sparsh<span className="text-accent">.</span>
          </h1>
        </div>
        <div className="mobile-loader-line-container w-48 h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div className="mobile-loader-progress w-full h-full bg-accent origin-left scale-x-0 shadow-[0_0_15px_rgba(0,255,153,0.5)]" />
        </div>
      </div>

      {/* --- Desktop View --- */}
      <div className="hidden md:flex items-center justify-center relative">
        {/* Left shooting line */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-full w-40 h-[2px] bg-gradient-to-l from-accent to-transparent desktop-loader-line origin-right mr-6 shadow-[0_0_10px_rgba(0,255,153,0.5)] scale-x-0 opacity-0" />
        
        {/* Animated text letters */}
        <h1 className="flex text-7xl lg:text-8xl font-black tracking-tight select-none">
          {Array.from("Sparsh").map((char, i) => (
            <div key={i} className="char-wrap inline-block">
              <span className="desktop-loader-char opacity-0 inline-block transform-style-3d">{char}</span>
            </div>
          ))}
          <div className="char-wrap inline-block ml-1">
            <span className="desktop-accent-dot opacity-0 inline-block text-accent rounded-full">.</span>
          </div>
        </h1>

        {/* Right shooting line */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-full w-40 h-[2px] bg-gradient-to-r from-accent to-transparent desktop-loader-line origin-left ml-6 shadow-[0_0_10px_rgba(0,255,153,0.5)] scale-x-0 opacity-0" />
      </div>
    </div>
  );
};

export default Loader;
