"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { BsGithub, BsTwitterX } from "react-icons/bs";
import { FaLinkedinIn, FaHashnode } from "react-icons/fa6";
import { HiArrowUp } from "react-icons/hi";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const socialLinks = [
  { href: "https://github.com/Sparsh47", icon: BsGithub, label: "GitHub" },
  {
    href: "https://www.linkedin.com/in/sparsh47/",
    icon: FaLinkedinIn,
    label: "LinkedIn",
  },
  { href: "https://x.com/D_E_V_sparsh", icon: BsTwitterX, label: "X" },
  {
    href: "https://sparsh-shandilya.hashnode.dev/",
    icon: FaHashnode,
    label: "Hashnode",
  },
];

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!footerRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(".footer-content", {
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 95%",
          once: true,
        },
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={footerRef} className="w-full bg-background text-white pb-8">
      {/* Gradient divider */}
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent mb-8" />

      <div className="footer-content flex flex-col items-center gap-6 px-5">
        {/* Social links */}
        <div className="flex items-center gap-5">
          {socialLinks.map((social, i) => (
            <Link
              key={i}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-white/10 text-white/40 hover:text-accent hover:border-accent/40 hover:shadow-[0_0_10px_rgba(0,255,153,0.12)] transition-all duration-300"
            >
              <social.icon className="w-4 h-4" />
            </Link>
          ))}
        </div>

        {/* Copyright */}
        <div className="flex items-center gap-2 text-sm text-white/40">
          <span className="text-lg font-bold text-accent">©</span>
          {new Date().getUTCFullYear()} Sparsh Shandilya
        </div>

        {/* Back to top */}
        <button
          onClick={scrollToTop}
          className="group flex items-center gap-2 text-xs uppercase tracking-widest text-white/30 hover:text-accent transition-colors duration-300"
        >
          Back to top
          <HiArrowUp className="w-3 h-3 group-hover:-translate-y-1 transition-transform duration-300" />
        </button>
      </div>
    </footer>
  );
};

export default Footer;
