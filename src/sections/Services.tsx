"use client";

import React, { FC, useEffect, useState, useLayoutEffect, useRef } from "react";
import ServiceCard from "@/components/ServiceCard";
import { ServiceItem } from "@/types/firebaseTypes";
import { fetchServices } from "@/lib/utils";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const Service: FC = () => {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const items = await fetchServices();
      setServices(items);
    })();
  }, []);

  useLayoutEffect(() => {
    if (!containerRef.current || services.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Section heading
      gsap.from(".services-heading", {
        scrollTrigger: {
          trigger: containerRef.current!,
          start: "top 85%",
          once: true,
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });

      // Cards: alternate from left / right
      const cards = gsap.utils.toArray<HTMLElement>(".service-card");
      cards.forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
          x: i % 2 === 0 ? -60 : 60,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [services]);

  return (
    <div
      ref={containerRef}
      className="relative bg-background w-full min-h-screen flex flex-col items-center justify-center gap-10 text-white px-5 md:px-14 overflow-hidden"
    >
      {/* Decorative dot-grid background */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.03]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="dotGrid" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dotGrid)" />
      </svg>

      {/* Heading */}
      <div className="services-heading text-center relative z-[1]">
        <p className="text-accent text-xs md:text-sm uppercase tracking-[0.25em] font-semibold mb-3">
          What I Offer
        </p>
        <h2 className="text-4xl mt-20 md:mt-0 md:text-5xl lg:text-6xl font-bold">
          What I Do<span className="text-accent">?</span>
        </h2>
        <div className="mt-4 mx-auto w-16 h-1 rounded-full bg-accent opacity-70" />
      </div>

      <div className="relative z-[1] w-full max-w-7xl grid grid-cols-1 md:grid-cols-2 gap-10">
        {services.length > 0 &&
          services
            .sort((a, b) => a.rank - b.rank)
            .map((service) => (
              <div key={service.id} className="service-card">
                <ServiceCard service={service} number={service.rank} />
              </div>
            ))}
      </div>
    </div>
  );
};

export default Service;
