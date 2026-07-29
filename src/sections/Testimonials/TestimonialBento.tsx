"use client";

import React from "react";
import TestimonialCard from "@/components/TestimonialCard";
import { TestimonialItem } from "@/types/firebaseTypes";

interface TestimonialBentoProps {
  data: TestimonialItem[];
}

// ─── Shared grid wrapper ────────────────────────────────────────────────────────
const Grid = ({
  children,
  cols = 3,
}: {
  children: React.ReactNode;
  cols?: number;
}) => (
  <div
    className={`grid gap-4 w-full max-w-6xl mx-auto`}
    style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
  >
    {children}
  </div>
);

// ─── Layout variants ────────────────────────────────────────────────────────────

/** 1 card — centred, max-width */
const Layout1 = ({ items }: { items: TestimonialItem[] }) => (
  <div className="w-full max-w-xl mx-auto">
    <div className="testimonial-item">
      <TestimonialCard testimonial={items[0]} />
    </div>
  </div>
);

/**
 * 2 cards — side by side (equal width on md+, stacked on mobile)
 */
const Layout2 = ({ items }: { items: TestimonialItem[] }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl mx-auto">
    {items.map((t) => (
      <div key={t.id} className="testimonial-item">
        <TestimonialCard testimonial={t} />
      </div>
    ))}
  </div>
);

/**
 * 3 cards — 3-col row; featured (or first) spans 2 cols, others 1
 * Visual: [featured wide] [card]
 *         [card          ]
 */
const Layout3 = ({ items }: { items: TestimonialItem[] }) => {
  const fi = items.findIndex((t) => t.featured);
  const featured = fi !== -1 ? items[fi] : items[0];
  const rest = items.filter((t) => t.id !== featured.id);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-5xl mx-auto">
      <div className="testimonial-item md:col-span-2">
        <TestimonialCard testimonial={featured} />
      </div>
      {rest.map((t) => (
        <div key={t.id} className="testimonial-item md:col-span-1">
          <TestimonialCard testimonial={t} />
        </div>
      ))}
    </div>
  );
};

/**
 * 4 cards
 * Row 1: [featured — col-span 2] [card]
 * Row 2: [card] [card]
 */
const Layout4 = ({ items }: { items: TestimonialItem[] }) => {
  const fi = items.findIndex((t) => t.featured);
  const featured = fi !== -1 ? items[fi] : items[0];
  const rest = items.filter((t) => t.id !== featured.id);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-6xl mx-auto">
      {/* Wide featured card */}
      <div className="testimonial-item md:col-span-2">
        <TestimonialCard testimonial={featured} />
      </div>
      {/* First standard card — row 1 col 3 */}
      <div className="testimonial-item md:col-span-1">
        <TestimonialCard testimonial={rest[0]} />
      </div>
      {/* Remaining 2 cards fill row 2 */}
      {rest.slice(1).map((t) => (
        <div key={t.id} className="testimonial-item md:col-span-1">
          <TestimonialCard testimonial={t} />
        </div>
      ))}
    </div>
  );
};

/**
 * 5 cards
 * Row 1: [featured — col-span 2] [card] [card]   (3-col)
 * Row 2: [card] [card]                           (2-col, centred)
 */
const Layout5 = ({ items }: { items: TestimonialItem[] }) => {
  const fi = items.findIndex((t) => t.featured);
  const featured = fi !== -1 ? items[fi] : items[0];
  const rest = items.filter((t) => t.id !== featured.id);

  return (
    <div className="flex flex-col gap-4 w-full max-w-6xl mx-auto">
      {/* Row 1 — 3 columns, featured spans 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="testimonial-item md:col-span-2">
          <TestimonialCard testimonial={featured} />
        </div>
        <div className="testimonial-item">
          <TestimonialCard testimonial={rest[0]} />
        </div>
      </div>
      {/* Row 2 — 3 columns, 3 remaining cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {rest.slice(1).map((t) => (
          <div key={t.id} className="testimonial-item">
            <TestimonialCard testimonial={t} />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 6 cards
 * Row 1: [featured — col-span 2] [card] [card]  (3-col, featured=2)
 * Row 2: [card] [card] [card]                   (3-col)
 */
const Layout6 = ({ items }: { items: TestimonialItem[] }) => {
  const fi = items.findIndex((t) => t.featured);
  const featured = fi !== -1 ? items[fi] : items[0];
  const rest = items.filter((t) => t.id !== featured.id);

  return (
    <div className="flex flex-col gap-4 w-full max-w-6xl mx-auto">
      {/* Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="testimonial-item md:col-span-2">
          <TestimonialCard testimonial={featured} />
        </div>
        <div className="testimonial-item">
          <TestimonialCard testimonial={rest[0]} />
        </div>
      </div>
      {/* Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {rest.slice(1).map((t) => (
          <div key={t.id} className="testimonial-item">
            <TestimonialCard testimonial={t} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Main component ─────────────────────────────────────────────────────────────

const TestimonialBento = ({ data }: TestimonialBentoProps) => {
  const items = data.slice(0, 6);
  const count = items.length;

  if (count === 0) return null;
  if (count === 1) return <Layout1 items={items} />;
  if (count === 2) return <Layout2 items={items} />;
  if (count === 3) return <Layout3 items={items} />;
  if (count === 4) return <Layout4 items={items} />;
  if (count === 5) return <Layout5 items={items} />;
  return <Layout6 items={items} />;
};

export default TestimonialBento;
