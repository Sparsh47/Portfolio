"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { testimonials as fallbackTestimonials } from "@/constants/constants";
import { fetchTestimonials } from "@/lib/utils";
import { TestimonialItem } from "@/types/firebaseTypes";
import TestimonialBento from "./Testimonials/TestimonialBento";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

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
          y: 30,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.12,
        },
        "-=0.5"
      );
    }, containerRef);

    return () => ctx.revert();
  }, [loading]);

  // Only show up to 6 on the homepage
  const previewData = data.slice(0, 6);
  const hasMore = data.length > 6;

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

      {/* Glow blob */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-accent/[0.03] rounded-full blur-3xl pointer-events-none" />

      {/* Section heading */}
      <div className="testimonials-heading w-full flex flex-col justify-center items-center text-center pb-16">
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

      {/* Bento grid */}
      <div className="relative z-[1] w-full">
        {!loading && previewData.length > 0 && (
          <TestimonialBento data={previewData} />
        )}
        {loading && (
          <div className="flex justify-center items-center h-48">
            <div className="w-8 h-8 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
          </div>
        )}
      </div>

      {/* CTA — always show the link to full page */}
      {!loading && (
        <div className="mt-14 flex flex-col items-center gap-3">
          <Link
            href="/testimonials"
            className="group inline-flex items-center gap-2 px-7 py-3 rounded-full border border-accent/30 text-accent text-sm font-semibold tracking-wide transition-all duration-300 hover:bg-accent hover:text-black hover:border-accent hover:shadow-[0_0_24px_rgba(0,255,153,0.3)]"
          >
            {hasMore ? "View All Testimonials" : "See Full Testimonials Page"}
            <svg
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>
          {hasMore && (
            <p className="text-white/30 text-xs">
              +{data.length - 6} more testimonials
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Testimonials;
