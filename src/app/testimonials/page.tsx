"use client";

import React, { useEffect, useState } from "react";
import { TestimonialItem } from "@/types/firebaseTypes";
import { fetchTestimonials } from "@/lib/utils";
import { testimonials as fallbackTestimonials } from "@/constants/constants";
import TestimonialCard from "@/components/TestimonialCard";
import Link from "next/link";

export default function TestimonialsPage() {
  const [data, setData] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await fetchTestimonials();
        setData(result.length > 0 ? result : (fallbackTestimonials as TestimonialItem[]));
      } catch {
        setData(fallbackTestimonials as TestimonialItem[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* ── Background glows ─────────────────────────────── */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-accent/[0.04] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-accent/[0.03] rounded-full blur-[100px] pointer-events-none" />

      {/* ── Page content ─────────────────────────────────── */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-10 lg:px-20 py-12 md:py-20">

        {/* Back button */}
        <Link
          href="/#testimonials"
          className="inline-flex items-center gap-2 text-white/40 hover:text-accent text-sm font-medium transition-colors duration-200 mb-12 group"
        >
          <svg
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
          </svg>
          Back to Portfolio
        </Link>

        {/* Page header */}
        <div className="mb-16 text-center">
          <p className="text-accent text-xs md:text-sm uppercase tracking-[0.3em] font-semibold mb-4">
            All Testimonials
          </p>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-5 leading-tight">
            What People{" "}
            <span className="text-accent relative inline-block">
              Say
              <span className="absolute -bottom-1 left-0 w-full h-[3px] rounded-full bg-accent/50" />
            </span>
          </h1>
          <p className="text-white/40 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Every project, every collaboration — here&apos;s what the people I&apos;ve worked with
            have to say about the experience.
          </p>

          {/* Divider */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="h-px w-16 bg-white/10" />
            <div className="w-1.5 h-1.5 rounded-full bg-accent/60" />
            <div className="h-px w-16 bg-white/10" />
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
            <p className="text-white/30 text-sm">Loading testimonials…</p>
          </div>
        )}

        {/* Testimonials grid */}
        {!loading && data.length === 0 && (
          <div className="text-center py-24">
            <p className="text-white/30 text-lg">No testimonials yet.</p>
          </div>
        )}

        {!loading && data.length > 0 && (
          <>
            {/* Count badge */}
            <div className="flex items-center gap-3 mb-8">
              <span className="text-white/25 text-sm font-medium">
                {data.length} testimonial{data.length !== 1 ? "s" : ""}
              </span>
              <div className="h-px flex-1 bg-white/[0.06]" />
            </div>

            {/* Masonry-style responsive grid */}
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
              {data.map((testimonial, i) => (
                <div
                  key={testimonial.id}
                  className="break-inside-avoid"
                  style={{
                    animation: `fadeInUp 0.5s ease both`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                >
                  <TestimonialCard
                    testimonial={testimonial}
                    size={testimonial.featured ? "large" : "default"}
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {/* Footer note */}
        {!loading && data.length > 0 && (
          <div className="mt-20 text-center border-t border-white/[0.06] pt-10">
            <p className="text-white/25 text-sm">
              Want to add your voice?{" "}
              <Link
                href="/#contact"
                className="text-accent/70 hover:text-accent underline underline-offset-2 transition-colors"
              >
                Get in touch
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
