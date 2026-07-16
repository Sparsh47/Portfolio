"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { toast } from "sonner";

const ContactForm = () => {
  const [isSending, setIsSending] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  
  const fNameRef = useRef<HTMLInputElement>(null);
  const lNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const budgetRef = useRef<HTMLSelectElement>(null);
  const timelineRef = useRef<HTMLSelectElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    if (!containerRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Single container fade-in — no per-field opacity manipulation
      gsap.from(containerRef.current, {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 92%",
          once: true,
        },
        opacity: 0,
        y: 50,
        duration: 0.8,
        ease: "power3.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSending(true);

    const fName = fNameRef.current?.value;
    const lName = lNameRef.current?.value;
    const email = emailRef.current?.value;
    const phone = phoneRef.current?.value;
    const budget = budgetRef.current?.value;
    const timeline = timelineRef.current?.value;
    const desc = descRef.current?.value;

    const loadingToast = toast.loading("Sending email...");

    try {
      const response = await fetch("/api/sendEmail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fName, lName, email, phone, budget, timeline, desc }),
      });

      const result = await response.json();

      toast.dismiss(loadingToast);

      if (result.success) {
        toast.success("Message sent successfully!");
        formRef.current?.reset();
      } else {
        toast.error(result.message || "Failed to send message.");
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  const inputClasses =
    "w-full bg-[#2a2930] rounded-xl px-4 py-3.5 outline-none border border-white/10 focus:border-accent/50 transition-all duration-300 text-white placeholder:text-white/50 focus:shadow-[0_0_20px_rgba(0,255,153,0.08)] focus:ring-1 focus:ring-accent/30";

  return (
    <div
      ref={containerRef}
      className="relative z-[1] w-full xl:w-2/3 p-6 md:p-10 glass rounded-2xl shadow-xl"
    >
      <h2 className="form-heading text-2xl md:text-3xl font-bold text-white py-4 md:py-6">
        Let&apos;s work <span className="text-accent">together</span>
      </h2>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="w-full flex flex-col gap-5 md:gap-8"
      >
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-5">
          <input
            className={inputClasses}
            ref={fNameRef}
            name="fName"
            type="text"
            placeholder="First Name"
            required
          />
          <input
            className={inputClasses}
            ref={lNameRef}
            name="lName"
            type="text"
            placeholder="Last Name"
            required
          />
        </div>
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-5">
          <input
            className={inputClasses}
            ref={emailRef}
            type="email"
            name="email"
            placeholder="Email Address"
            required
          />
          <input
            className={inputClasses}
            ref={phoneRef}
            name="phoneNumber"
            type="tel"
            placeholder="Phone Number (with country code)"
            required
          />
        </div>
        
        {/* New fields replacing Services dropdown */}
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-5">
          <select
            className={`${inputClasses} text-white/40`}
            ref={budgetRef}
            name="budget"
            defaultValue=""
            required
          >
            <option value="" disabled>Select a Budget</option>
            <option value="Less than $1k">Less than $1,000</option>
            <option value="$1k - $5k">$1,000 - $5,000</option>
            <option value="$5k - $10k">$5,000 - $10,000</option>
            <option value="More than $10k">More than $10,000</option>
          </select>
          <select
            className={`${inputClasses} text-white/40`}
            ref={timelineRef}
            name="timeline"
            defaultValue=""
            required
          >
            <option value="" disabled>Project Timeline</option>
            <option value="Less than 1 month">Less than 1 month</option>
            <option value="1 - 3 months">1 - 3 months</option>
            <option value="3 - 6 months">3 - 6 months</option>
            <option value="More than 6 months">More than 6 months</option>
          </select>
        </div>

        <textarea
          className={inputClasses}
          ref={descRef}
          name="description"
          placeholder="Enter your message here"
          rows={7}
          required
        />
        <button
          disabled={isSending}
          className="btn-shimmer self-start py-3 px-8 rounded-full bg-accent text-black font-semibold transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,255,153,0.3)] hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSending ? "Sending..." : "Send Message"}
        </button>
      </form>
    </div>
  );
};

export default ContactForm;
