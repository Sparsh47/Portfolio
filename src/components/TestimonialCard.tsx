import React from "react";
import { TestimonialItem } from "@/types/firebaseTypes";

interface TestimonialCardProps {
  testimonial: TestimonialItem;
  /** size is kept for the /testimonials full page; bento always uses default */
  size?: "default" | "large" | "hero";
}

const TestimonialCard = ({
  testimonial,
  size = "default",
}: TestimonialCardProps) => {
  const isFeatured = testimonial.featured || false;
  const isLarger = size === "large" || size === "hero";

  return (
    <div
      className={`relative rounded-2xl flex flex-col gap-3 transition-all duration-300
        backdrop-blur-md border
        ${isLarger ? "p-5 md:p-7" : "p-4 md:p-5"}
        ${
          isFeatured
            ? "bg-[#232229]/90 border-accent/25 shadow-[0_4px_24px_rgba(0,0,0,0.18)] hover:shadow-[0_0_32px_rgba(0,255,153,0.09)] hover:-translate-y-0.5"
            : "bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.055] hover:border-accent/15 hover:shadow-[0_0_20px_rgba(0,255,153,0.05)]"
        }`}
    >
      {/* Decorative quote mark */}
      <svg
        className="absolute top-3 right-4 w-7 h-7 text-accent/[0.09]"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <path d="M20 60c0-15 10-30 25-35l3 7c-10 4-14 12-14 18h12v25H20V60zm35 0c0-15 10-30 25-35l3 7c-10 4-14 12-14 18h12v25H55V60z" />
      </svg>

      {/* Featured badge */}
      {isFeatured && testimonial.badge && (
        <span className="absolute -top-3 left-6 bg-accent text-black text-[9px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full shadow-sm">
          {testimonial.badge}
        </span>
      )}

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0 w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center border border-accent/15">
          <span className="text-accent font-semibold text-sm">
            {testimonial.avatarText || testimonial.name.charAt(0)}
          </span>
        </div>
        <div>
          <h4 className="text-[15px] font-bold text-white leading-tight">
            {testimonial.name}
          </h4>
          <p className="text-white/45 text-xs mt-0.5 leading-snug">
            {testimonial.position}
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-dashed border-white/[0.08]" />

      {/* Content */}
      <p className="text-white/65 text-[13.5px] leading-relaxed">
        {testimonial.content}
      </p>
    </div>
  );
};

export default TestimonialCard;
