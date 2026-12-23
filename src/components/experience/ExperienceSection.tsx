"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { EXPERIENCE_ENTRIES } from "@/data/experience";
import { EDITORIAL_EASE, ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    ensureGsapRegistered();
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Growing vibrant red vertical timeline spine
      gsap.fromTo(
        "[data-spine-fill]",
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: {
            trigger: "[data-journey-list]",
            start: "top 75%",
            end: "bottom 60%",
            scrub: 0.4,
          },
        }
      );

      // Outlined year fills with vibrant red as you scroll past
      gsap.fromTo(
        "[data-year-fill]",
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          duration: 1.1,
          ease: EDITORIAL_EASE,
          scrollTrigger: {
            trigger: "[data-year-wrap]",
            start: "top 78%",
            once: true,
          },
        }
      );

      gsap.from("[data-journey-card]", {
        x: 28,
        opacity: 0,
        duration: 0.8,
        ease: EDITORIAL_EASE,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-journey-card]",
          start: "top 82%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="experience-heading"
      className="border-t border-hairline bg-canvas py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <h2
          id="experience-heading"
          className="type-display text-ink text-[clamp(2.5rem,1.5rem+3.8vw,5.2rem)]"
        >
          Journey{" "}
          <span className="type-editorial-serif font-normal text-accent">
            &amp; Role
          </span>
        </h2>

        <div
          data-journey-list
          className="relative mt-16 pl-7 sm:mt-20 sm:pl-12"
        >
          {/* Red timeline spine */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1 top-2 w-[2px] bg-hairline"
          >
            <div data-spine-fill className="h-full w-full bg-accent" />
          </div>

          {EXPERIENCE_ENTRIES.map((entry) => (
            <article key={entry.company} className="space-y-8">
              {/* Huge outlined year mark filling with red (matches reference video) */}
              <div data-year-wrap className="relative inline-block">
                <p
                  aria-hidden="true"
                  className="type-outline text-[clamp(3.2rem,1.8rem+6vw,7.4rem)] font-bold tracking-[-0.045em] leading-[0.95] select-none"
                >
                  2025–Now
                </p>
                <p
                  data-year-fill
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 text-[clamp(3.2rem,1.8rem+6vw,7.4rem)] font-bold tracking-[-0.045em] leading-[0.95] text-accent select-none"
                >
                  2025–Now
                </p>
                <span className="sr-only">
                  {entry.period}. {entry.periodNote}.
                </span>
              </div>

              <div
                data-journey-card
                className="grid grid-cols-1 gap-10 border-t border-hairline pt-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <p className="text-xs font-medium text-accent">{entry.period}</p>
                  <p className="mt-1 text-xs text-muted">{entry.periodNote}</p>

                  <h3 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink">
                    {entry.company}
                  </h3>
                  <p className="mt-1 text-base font-medium text-muted">
                    {entry.role} · {entry.location}
                  </p>

                  <ul className="mt-6 flex flex-wrap gap-2">
                    {entry.tools.map((tool) => (
                      <li
                        key={tool}
                        className="rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-xs font-medium text-ink"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-8 lg:col-span-8">
                  <p className="text-lg leading-[1.68] text-ink">
                    {entry.summary}
                  </p>

                  <ul className="space-y-3 text-[15px] leading-[1.65] text-ink/85">
                    {entry.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Voicium strictly kept inside Autolinium internship context */}
                  <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
                    <h4 className="text-xl font-bold tracking-[-0.02em] text-ink">
                      {entry.voiciumContext.title}
                    </h4>
                    <p className="mt-3 text-[15px] leading-[1.68] text-muted">
                      {entry.voiciumContext.description}
                    </p>
                    <p className="mt-4 text-xs text-muted">
                      Products referenced in company context:{" "}
                      <span className="font-medium text-ink">
                        {entry.companyProductsReferenced.join(" · ")}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
