import React from "react";
import { TestimonialItem } from "@/types/firebaseTypes";

interface TestimonialCardProps {
  testimonial: TestimonialItem;
}

const TestimonialCard = ({ testimonial }: TestimonialCardProps) => {
  const isFeatured = testimonial.featured || false;
  return (
    <div
      className={`relative p-6 md:p-8 rounded-3xl flex flex-col gap-4 transition-all duration-300
      backdrop-blur-md border
      ${
        isFeatured
          ? "bg-secondary/80 border-accent/20 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1 lg:-mx-4 lg:p-10 z-10 hover:shadow-[0_0_30px_rgba(0,255,153,0.08)]"
          : "bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06] hover:border-accent/15 hover:shadow-[0_0_20px_rgba(0,255,153,0.05)]"
      }`}
    >
      {/* Decorative quote mark */}
      <svg
        className="absolute top-4 right-5 w-8 h-8 text-accent/[0.08]"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <path d="M20 60c0-15 10-30 25-35l3 7c-10 4-14 12-14 18h12v25H20V60zm35 0c0-15 10-30 25-35l3 7c-10 4-14 12-14 18h12v25H55V60z" />
      </svg>

      {/* Featured Badge */}
      {isFeatured && (
        <span className="absolute -top-3 left-8 bg-accent text-black text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full shadow-sm">
          {testimonial.badge || "Featured"}
        </span>
      )}

      {/* Header */}
      <div className="flex gap-4 relative">
        <div className="flex-shrink-0 w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center overflow-hidden border border-accent/10">
          <span className="text-accent font-medium text-lg">
            {testimonial.avatarText || testimonial.name.charAt(0)}
          </span>
        </div>

        <div className="flex flex-col justify-center w-full relative pb-4">
          <h4 className="text-[17px] font-bold text-white leading-tight">
            {testimonial.name}
          </h4>
          <p className="text-white/50 text-sm mt-0.5">{testimonial.position}</p>

          <div className="absolute bottom-0 left-0 w-full border-t border-dashed border-white/10" />
        </div>
      </div>

      {/* Content */}
      <p className="text-white/70 text-[15px] leading-relaxed pt-1">
        {testimonial.content}
      </p>
    </div>
  );
};

export default TestimonialCard;
