"use client";

import { useLayoutEffect, useRef } from "react";
import ContactForm from "@/components/ContactForm";
import { IconType } from "react-icons";
import { IoCall, IoMail, IoLocation } from "react-icons/io5";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const Contact = () => {
  const contactRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!contactRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(".contact-heading", {
        scrollTrigger: {
          trigger: contactRef.current,
          start: "top 85%",
          once: true,
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });

      gsap.from(".contact-card", {
        scrollTrigger: {
          trigger: contactRef.current,
          start: "top 75%",
          once: true,
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: "power2.out",
      });
    }, contactRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={contactRef}
      className="relative bg-background w-full min-h-screen flex flex-col items-center justify-center gap-10 lg:gap-16 p-5 py-20 text-white overflow-hidden"
    >
      {/* Decorative SVG circuit pattern */}
      <svg
        className="absolute left-0 top-1/4 w-60 h-60 md:w-80 md:h-80 text-accent/[0.03] pointer-events-none"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.5"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="100" cy="100" r="80" strokeDasharray="4 8" />
        <circle cx="100" cy="100" r="60" strokeDasharray="2 12" />
        <circle cx="100" cy="100" r="40" strokeDasharray="6 6" />
        <line x1="20" y1="100" x2="180" y2="100" strokeDasharray="3 6" />
        <line x1="100" y1="20" x2="100" y2="180" strokeDasharray="3 6" />
      </svg>

      {/* Heading */}
      <div className="contact-heading text-center relative z-[1]">
        <p className="text-accent text-xs md:text-sm uppercase tracking-[0.25em] font-semibold mb-3">
          Get In Touch
        </p>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold">
          Contact <span className="text-accent">Me</span>
        </h2>
        <div className="mt-4 mx-auto w-16 h-1 rounded-full bg-accent opacity-70" />
      </div>

      <ContactForm />

      {/* Contact info cards */}
      <div className="relative z-[1] w-full flex flex-col sm:flex-row justify-center gap-6 sm:gap-8 max-w-3xl">
        <ContactCard Icon={IoCall} value="(+91) 92895 97139" />
        <ContactCard Icon={IoMail} value="sparshshandilya123@gmail.com" />
        <ContactCard Icon={IoLocation} value="Delhi, India" />
      </div>
    </div>
  );
};

const ContactCard = ({ Icon, value }: { Icon: IconType; value: string }) => {
  return (
    <div className="contact-card flex items-center gap-4 px-4 py-3 rounded-xl bg-secondary/50 border border-white/[0.04] hover:border-accent/20 transition-all duration-300 group">
      <div className="w-10 h-10 md:w-12 md:h-12 p-2.5 md:p-3 bg-accent/10 rounded-lg group-hover:bg-accent/20 transition-colors duration-200">
        <Icon className="w-full h-full text-accent" />
      </div>
      <p className="text-sm md:text-base text-white/70 group-hover:text-white transition-colors duration-200">
        {value}
      </p>
    </div>
  );
};

export default Contact;
