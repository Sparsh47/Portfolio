"use client";

import React from "react";
import TestimonialCard from "@/components/TestimonialCard";
import { TestimonialItem } from "@/types/firebaseTypes";

interface TestimonialSliderProps {
  data: TestimonialItem[];
}

const TestimonialSlider = ({ data }: TestimonialSliderProps) => {
  // Triple data so the loop is seamless at -33.333%
  const loopData = [...data, ...data, ...data];

  return (
    <div className="relative w-full overflow-hidden py-4 space-y-6">
      {/* Fade masks on left & right edges */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 md:w-32"
        style={{
          background:
            "linear-gradient(to right, #1c1b22 0%, transparent 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 md:w-32"
        style={{
          background:
            "linear-gradient(to left, #1c1b22 0%, transparent 100%)",
        }}
      />

      {/* Row 1 — left to right (reverse marquee) */}
      <div className="flex w-max animate-marquee-reverse pause-on-hover gap-5 md:gap-6">
        {loopData.map((testimonial, index) => (
          <div
            key={`row1-${testimonial.id}-${index}`}
            className="w-[280px] sm:w-[340px] md:w-[420px] shrink-0"
          >
            <TestimonialCard testimonial={testimonial} />
          </div>
        ))}
      </div>

      {/* Row 2 — right to left (normal marquee) */}
      <div className="flex w-max animate-marquee pause-on-hover gap-5 md:gap-6">
        {loopData.map((testimonial, index) => (
          <div
            key={`row2-${testimonial.id}-${index}`}
            className="w-[280px] sm:w-[340px] md:w-[420px] shrink-0"
          >
            <TestimonialCard testimonial={testimonial} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestimonialSlider;
