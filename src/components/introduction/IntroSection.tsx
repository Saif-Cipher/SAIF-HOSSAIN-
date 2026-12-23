"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PROFILE } from "@/data/profile";
import { EDITORIAL_EASE, ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function IntroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    ensureGsapRegistered();
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-intro-reveal]", {
        y: 28,
        opacity: 0,
        duration: 0.78,
        stagger: 0.09,
        ease: EDITORIAL_EASE,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 78%",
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
      className="relative border-t border-hairline bg-canvas py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-3" data-intro-reveal>
            <p className="type-index text-muted">01 / Introduction</p>
            <p className="type-hand mt-3 text-2xl -rotate-2">
              inside the craft
            </p>
          </div>

          <div className="lg:col-span-9">
            <h2
              id="intro-heading"
              tabIndex={-1}
              data-intro-reveal
              className="type-display max-w-[980px] text-ink text-[clamp(2.2rem,1.4rem+3.2vw,4.5rem)] leading-[1.02]"
            >
              I&apos;m Saif Hossain. I build{" "}
              <span className="type-editorial-serif font-normal text-accent">
                AI-powered workflows
              </span>
              , automation systems, and digital experiences.
            </h2>

            <div
              data-intro-reveal
              className="mt-10 grid grid-cols-1 gap-8 border-t border-hairline pt-8 md:grid-cols-12"
            >
              <p className="text-lg leading-[1.65] text-ink/90 md:col-span-7">
                {PROFILE.supportingStatement}
              </p>
              <p className="text-[15px] leading-[1.7] text-muted md:col-span-5">
                Bringing together technical workflow engineering and creative
                visual communication — from n8n and voice-agent workflows to
                web interfaces and promotional video storytelling.
              </p>
            </div>
          </div>
        </div>

        {/* Core specialization pillars — asymmetric hairline editorial layout */}
        <div
          data-intro-reveal
          className="mt-20 grid grid-cols-1 border-t border-hairline sm:grid-cols-2 lg:mt-28 lg:grid-cols-4"
        >
          {PROFILE.specializations.map((spec, idx) => (
            <div
              key={spec.index}
              className={`flex flex-col justify-between border-b border-hairline py-8 pr-6 lg:border-b-0 ${
                idx > 0 ? "lg:border-l lg:pl-8" : ""
              } ${idx % 2 === 1 ? "sm:border-l sm:pl-6 lg:pl-8" : ""}`}
            >
              <div>
                <span className="type-index text-accent">{spec.index}</span>
                <h3 className="mt-3 text-xl font-semibold tracking-[-0.025em] text-ink">
                  {spec.title}
                </h3>
                <ul className="mt-5 space-y-2 text-[14px] leading-[1.55] text-muted">
                  {spec.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink/40"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
