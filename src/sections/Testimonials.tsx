"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { testimonials as fallbackTestimonials } from "@/constants/constants";
import TestimonialCard from "@/components/TestimonialCard";
import { fetchTestimonials } from "@/lib/utils";
import { TestimonialItem } from "@/types/firebaseTypes";
import TestimonialFlex from "./Testimonials/TestimonialFlex";
import TestimonialSlider from "./Testimonials/TestimonialSlider";
import TestimonialBento from "./Testimonials/TestimonialBento";

const Testimonials = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const testimonialsData = await fetchTestimonials();

        if (testimonialsData.length > 0) {
          setData(testimonialsData);
        } else {
          setData(fallbackTestimonials as TestimonialItem[]);
        }
      } catch (error) {
        console.error("Error fetching testimonials:", error);
        setData(fallbackTestimonials as TestimonialItem[]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useLayoutEffect(() => {
    if (loading) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          once: true,
        },
      });

      tl.from(".testimonials-heading", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      }).from(
        ".testimonial-item",
        {
          y: 40,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.2,
        },
        "-=0.4"
      );
    }, containerRef);

    return () => ctx.revert();
  }, [loading]);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-screen bg-background flex flex-col items-center justify-center py-20 px-5 md:px-10 lg:px-20 overflow-hidden"
    >
      {/* Floating decorative quote mark */}
      <svg
        className="absolute top-16 right-10 md:right-20 w-40 h-40 md:w-60 md:h-60 text-accent/[0.03] pointer-events-none"
        viewBox="0 0 100 100"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        style={{ animation: "float 6s ease-in-out infinite" }}
      >
        <path d="M20 60c0-15 10-30 25-35l3 7c-10 4-14 12-14 18h12v25H20V60zm35 0c0-15 10-30 25-35l3 7c-10 4-14 12-14 18h12v25H55V60z" />
      </svg>

      <div className="testimonials-heading w-full flex-col justify-center items-center text-center pb-16">
        <p className="text-accent text-xs md:text-sm uppercase tracking-[0.25em] font-semibold mb-3">
          Testimonials
        </p>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
          What They <span className="text-accent">Say</span>
        </h2>
        <div className="mt-2 mx-auto w-16 h-1 rounded-full bg-accent opacity-70" />
        <p className="mt-6 text-white/50 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          A few words from professionals I&apos;ve worked with.
        </p>
      </div>

      <div className="relative z-[1] w-full flex justify-center">
        {data.length > 0 && data.length <= 3 && <TestimonialFlex data={data} />}
        {data.length === 4 && <TestimonialSlider data={data} />}
        {data.length >= 5 && <TestimonialBento data={data} />}
      </div>
    </div>
  );
};

export default Testimonials;
