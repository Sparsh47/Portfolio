"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import NavLink from "./NavLink";
import Link from "next/link";
import { HiMenu, HiX } from "react-icons/hi";
import { navLinks } from "@/constants/constants";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const navRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  /* ── Slide-in on mount ─────────────────────────────────── */
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (navRef.current) {
      gsap.from(navRef.current, {
        y: -80,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.1,
      });
    }
  }, []);

  /* ── Track active section on scroll ────────────────────── */
  useEffect(() => {
    const sectionIds = navLinks.map((l) => l.href.replace("#", ""));

    const handleScroll = () => {
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ── Mobile menu anim ──────────────────────────────────── */
  useLayoutEffect(() => {
    if (!mobileMenuRef.current) return;

    if (isOpen) {
      gsap.fromTo(
        mobileMenuRef.current,
        { x: "100%", opacity: 0 },
        { x: "0%", opacity: 1, duration: 0.4, ease: "power3.out" }
      );
      gsap.from(mobileMenuRef.current.querySelectorAll(".mobile-nav-item"), {
        x: 30,
        opacity: 0,
        stagger: 0.06,
        duration: 0.35,
        ease: "power2.out",
        delay: 0.15,
      });
    }
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleHover = (event: any) => {
    const div = event.currentTarget.querySelector(".animate");
    gsap.to(div, { width: "100%", duration: 0.3 });
  };

  const handleHoverOut = (event: any) => {
    const div = event.currentTarget.querySelector(".animate");
    gsap.to(div, { width: 0, duration: 0.3 });
  };

  return (
    <div
      ref={navRef}
      className="fixed top-0 left-0 w-full flex items-center justify-between px-6 md:px-20 py-4 z-50 bg-background/70 backdrop-blur-xl border-b border-white/[0.04]"
    >
      <Link href="/" className="text-white font-black text-2xl md:text-4xl">
        Sparsh<span className="text-accent">.</span>
      </Link>

      <div className="flex items-center justify-center md:gap-10 text-white">
        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks!.map((link, index) => (
            <NavLink
              key={index}
              onClick={toggleMenu}
              handleHover={handleHover}
              handleHoverOut={handleHoverOut}
              link={link}
              isActive={activeSection === link.href.replace("#", "")}
            />
          ))}
        </div>

        {/* Mobile hamburger */}
        <div className="md:hidden flex items-center">
          <button
            onClick={toggleMenu}
            className="text-white focus:outline-none relative z-50"
          >
            {isOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div
          ref={mobileMenuRef}
          className="fixed inset-0 top-0 right-0 w-full h-screen bg-background/95 backdrop-blur-2xl flex flex-col items-center justify-center gap-8 md:hidden z-40"
        >
          {navLinks!.map((link, index) => (
            <div key={index} className="mobile-nav-item">
              <Link
                href={link.href}
                onClick={toggleMenu}
                className={`text-2xl font-medium transition-colors duration-200 ${
                  activeSection === link.href.replace("#", "")
                    ? "text-accent"
                    : "text-white hover:text-accent"
                }`}
              >
                {link.text}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Navbar;
