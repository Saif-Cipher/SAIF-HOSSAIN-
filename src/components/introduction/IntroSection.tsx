"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { EDITORIAL_EASE, ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const MARQUEE_ROW_1 = [
  "N8N",
  "VAPI",
  "NEXT.JS",
  "REACT",
  "MAKE.COM",
  "TAILWIND",
  "NODE.JS",
];

const MARQUEE_ROW_2 = [
  "TWILIO",
  "SUPABASE",
  "AIRTABLE",
  "OLLAMA",
  "PREMIERE PRO",
  "AFTER EFFECTS",
  "ELEVENLABS",
];

const INTRO_WORDS = [
  { text: "Hello,", accent: false, highlight: false },
  { text: "I'm", accent: false, highlight: false },
  { text: "Saif", accent: true, highlight: false },
  { text: "—", accent: false, highlight: false },
  { text: "an", accent: false, highlight: false },
  { text: "AI", accent: false, highlight: false },
  { text: "automation", accent: false, highlight: false },
  { text: "engineer", accent: false, highlight: false },
  { text: "who", accent: false, highlight: false },
  { text: "builds", accent: false, highlight: false },
  { text: "systems", accent: false, highlight: false },
  { text: "end to end.", accent: false, highlight: true },
] as const;

export function IntroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    ensureGsapRegistered();
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>("[data-ink-word]");
      if (words.length > 0) {
        // Compositor-only transform + opacity reveal (avoids mobile software blur repaints)
        gsap.fromTo(
          "[data-ink-block]",
          { opacity: 0.45, y: 20 },
          {
            opacity: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-ink-block]",
              start: "top 95%",
              end: "top 52%",
              scrub: 0.35,
            },
          }
        );

        gsap.fromTo(
          words,
          { opacity: 0.28 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-ink-block]",
              start: "top 86%",
              end: "bottom 58%",
              scrub: 0.3,
            },
          }
        );
      }

      gsap.from("[data-intro-sub]", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: EDITORIAL_EASE,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-intro-sub]",
          start: "top 88%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="intro"
      ref={sectionRef}
      aria-labelledby="intro-heading"
      className="relative scroll-mt-20 bg-canvas pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div data-ink-block className="max-w-[1120px]">
          <h2
            id="intro-heading"
            tabIndex={-1}
            className="type-display text-ink text-[clamp(2.05rem,1rem+4.4vw,5.6rem)] leading-[1.03]"
          >
            {INTRO_WORDS.map((word) => (
              <span
                key={word.text}
                data-ink-word
                className={
                  word.highlight
                    ? "inline-block bg-accent px-3 py-0.5 text-white mr-[0.18em]"
                    : word.accent
                    ? "type-editorial-serif inline-block mr-[0.22em] font-normal text-accent"
                    : "inline-block mr-[0.22em]"
                }
              >
                {word.text}
              </span>
            ))}
            <span data-ink-word className="inline-block text-ink/85">
              Workflows on the wire,
            </span>{" "}
            <span
              data-ink-word
              className="type-editorial-serif inline-block font-normal text-ink/45"
            >
              story in the frame.
            </span>
          </h2>
        </div>

        <p
          data-intro-sub
          className="mt-10 max-w-[64ch] text-base leading-[1.7] text-muted sm:text-lg"
        >
          I work across AI automation, workflow engineering, voice AI, web
          development, and creative production — turning ideas and repetitive
          processes into practical digital systems and engaging visual content.
        </p>
      </div>

      {/* Giant double-row kinetic marquee matching reference video */}
      <div
        className="marquee-wrapper mt-20 overflow-hidden border-y border-hairline py-6 sm:mt-28 sm:py-8"
        aria-hidden="true"
      >
        <div className="marquee-track marquee-left">
          {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((item, idx) => (
            <span
              key={`r1-${idx}`}
              className="inline-flex items-center gap-8 pr-8 text-[clamp(2.4rem,1.4rem+3.8vw,5rem)] font-bold tracking-[-0.04em] leading-none"
            >
              <span className={idx % 2 === 0 ? "text-ink" : "type-outline"}>
                {item}
              </span>
              <span className="h-3.5 w-3.5 rotate-45 bg-accent sm:h-4 sm:w-4" />
            </span>
          ))}
        </div>

        <div className="marquee-track marquee-right mt-4 sm:mt-5">
          {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((item, idx) => (
            <span
              key={`r2-${idx}`}
              className="inline-flex items-center gap-8 pr-8 text-[clamp(2.4rem,1.4rem+3.8vw,5rem)] font-bold tracking-[-0.04em] leading-none"
            >
              <span className={idx % 2 === 1 ? "text-ink" : "type-outline"}>
                {item}
              </span>
              <span className="h-3.5 w-3.5 rotate-45 bg-accent sm:h-4 sm:w-4" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
