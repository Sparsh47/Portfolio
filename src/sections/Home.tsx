"use client";

import React, { FC, useLayoutEffect, useRef, useEffect, useState, useCallback } from "react";
import { BiDownload } from "react-icons/bi";
import HomeLink from "../components/HomeLink";
import ProfilePhoto from "../components/ProfilePhoto";
import Link from "next/link";
import { homeLinks } from "@/constants/constants";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ── Particle constellation background ───────────────────── */
const ParticleField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
    }[] = [];
    const COUNT = 60;
    const CONNECT_DIST = 140;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECT_DIST) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0,255,153,${0.08 * (1 - dist / CONNECT_DIST)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Dots
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,255,153,0.3)";
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};

/* ── Text scramble hook ──────────────────────────────────── */
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%";

function useTextScramble(finalText: string, delay = 500) {
  const [text, setText] = useState("");

  useEffect(() => {
    let frame = 0;
    const totalFrames = 25;
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const revealed = Math.floor(progress * finalText.length);
        let result = "";
        for (let i = 0; i < finalText.length; i++) {
          if (i < revealed) {
            result += finalText[i];
          } else {
            result += CHARS[Math.floor(Math.random() * CHARS.length)];
          }
        }
        setText(result);
        if (frame >= totalFrames) {
          clearInterval(interval);
          setText(finalText);
        }
      }, 35);
    }, delay);
    return () => clearTimeout(timer);
  }, [finalText, delay]);

  return text;
}

/* ── Count-up component ──────────────────────────────────── */
const CountUp = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const counted = useRef(false);

  useEffect(() => {
    if (!ref.current) return;
    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
      trigger: ref.current,
      start: "top 90%",
      once: true,
      onEnter: () => {
        if (counted.current) return;
        counted.current = true;
        const duration = 1800;
        const start = performance.now();
        const tick = (now: number) => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // ease out quad
          const eased = 1 - (1 - progress) * (1 - progress);
          setCount(Math.floor(eased * target));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
    });
  }, [target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
};

/* ── Home section ────────────────────────────────────────── */
const Home: FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const subtitle = useTextScramble("Software Developer", 600);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { duration: 0.6, ease: "power2.out" },
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          once: true,
        },
      });

      tl.from(".home-subtitle", { y: 30, opacity: 0 })
        .from(".home-title", { y: 30, opacity: 0 }, "-=0.4")
        .from(".home-text", { y: 30, opacity: 0 }, "-=0.4")
        .from(
          ".home-button",
          { scale: 0.8, opacity: 0, stagger: 0.1, ease: "back.out(1.7)" },
          "-=0.3"
        )
        .from(".home-photo", { scale: 0.8, opacity: 0 }, "-=0.4")
        .from(
          ".home-stat",
          { y: 20, opacity: 0, stagger: 0.1 },
          "-=0.4"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-screen flex flex-col items-center justify-center bg-background gap-10 px-5 pt-10 md:px-10 lg:px-20 overflow-hidden"
    >
      {/* Particle constellation background */}
      <ParticleField />

      <div className="relative z-[1] w-full flex flex-col md:flex-row items-center justify-center gap-10 md:gap-0">
        <div className="w-full md:w-1/2 text-white flex flex-col items-center md:items-start px-5 py-10 md:py-14">
          <h2 className="home-subtitle capitalize py-3 text-2xl md:text-3xl font-mono text-accent/90">
            {subtitle}
          </h2>
          <h1 className="home-title text-4xl md:text-5xl lg:text-6xl font-semibold text-center md:text-left">
            Hello I&apos;m
            <br />
            <span className="text-accent">Sparsh Shandilya</span>
          </h1>
          <p className="home-text text-justify py-6 md:py-10 leading-6 md:leading-8 font-light text-base md:text-lg w-full md:w-3/4 text-white/70">
            I&apos;m an innovative Full Stack Developer crafting seamless
            digital experiences with a flair for modern web technologies.
          </p>
          <div className="w-full flex flex-col md:flex-row items-center gap-4 md:gap-8 text-accent">
            <Link
              href="https://drive.google.com/file/d/1KJhqJtLeJv39wbtjfM3T4iyJ2HD4ZCpR/view?usp=sharing"
              className="home-button btn-shimmer flex gap-3 text-base items-center border border-accent rounded-full py-3 md:py-4 px-6 transition-all duration-300 ease-in-out hover:bg-accent hover:text-black hover:shadow-[0_0_25px_rgba(0,255,153,0.3)]"
            >
              Download CV
              <BiDownload className="w-5 h-5 md:w-6 md:h-6" />
            </Link>
            <div className="home-button flex items-center gap-5">
              {homeLinks.map((link, index) => (
                <HomeLink key={index} link={link.link} Icon={link.icon} />
              ))}
            </div>
          </div>
        </div>
        <div className="home-photo hidden md:flex justify-center items-center w-full md:w-1/2 max-w-lg md:max-w-lg lg:max-w-xl">
          <ProfilePhoto />
        </div>
      </div>

      <div className="relative z-[1] w-full md:w-[72%] grid grid-cols-2 md:flex md:flex-wrap justify-center md:justify-around gap-6 text-white px-5 md:px-0">
        {[
          { value: 200, suffix: "+", label: "Code\nCommits" },
          { value: 50, suffix: "+", label: "Github\nRepositories" },
          { value: 10, suffix: "+", label: "Projects\nCompleted" },
          { value: 5, suffix: "+", label: "Technologies\nMastered" },
        ].map((stat, idx) => (
          <div
            key={idx}
            className="home-stat flex flex-col md:flex-row gap-3 items-center text-center"
          >
            <span className="text-4xl md:text-5xl font-black">
              <CountUp target={stat.value} suffix={stat.suffix} />
            </span>
            <span className="text-sm md:text-base whitespace-pre-line text-white/60">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
