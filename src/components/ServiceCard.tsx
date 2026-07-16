"use client";

import { useRef, useState } from "react";
import { IoIosArrowRoundForward } from "react-icons/io";

interface ServiceCardProps {
  service: {
    title: string;
    desc: string;
  };
  number: number;
}

const ServiceCard = ({ service, number }: ServiceCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -8, y: x * 8 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-full flex flex-col justify-evenly p-5 md:p-8 group select-none cursor-pointer overflow-hidden rounded-2xl border border-white/[0.04] bg-secondary/50 hover:border-accent/20 transition-all duration-300"
      style={{
        transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: tilt.x === 0 ? "transform 0.5s ease" : "transform 0.1s ease",
      }}
      draggable="false"
    >
      {/* Watermark number */}
      <span className="absolute -top-4 -right-2 text-[7rem] md:text-[9rem] font-black text-white/[0.02] group-hover:text-accent/[0.06] transition-colors duration-500 select-none pointer-events-none leading-none">
        0{number}
      </span>

      <div className="relative z-[1] w-full flex items-center justify-between mb-4">
        <h3 className="text-4xl md:text-5xl font-bold text-background transition-all duration-200 ease-in-out text-shadow-white text-shadow-accent">
          0{number}
        </h3>
        <IoIosArrowRoundForward className="w-10 h-10 md:w-14 md:h-14 text-black bg-white rounded-full p-2 font-light cursor-pointer transition-all duration-300 ease-in-out rotate-45 group-hover:rotate-0 group-hover:bg-accent group-hover:shadow-[0_0_15px_rgba(0,255,153,0.3)]" />
      </div>
      <h2 className="relative z-[1] text-2xl md:text-3xl lg:text-4xl font-semibold group-hover:text-accent transition-all ease-in-out duration-200">
        {service.title}
      </h2>
      <p className="relative z-[1] font-thin text-[#ccc] text-justify text-sm md:text-base lg:text-lg group-hover:text-white/70 transition-all ease-in-out duration-200 mt-3">
        {service.desc}
      </p>

      {/* Gradient bottom line on hover */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </div>
  );
};

export default ServiceCard;
