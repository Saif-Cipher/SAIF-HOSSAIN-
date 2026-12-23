"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { EXPERIENCE_ENTRIES } from "@/data/experience";
import { PROFILE } from "@/data/profile";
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

      gsap.utils.toArray<HTMLElement>("[data-year-fill]").forEach((node) => {
        gsap.fromTo(
          node,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 1.0,
            ease: EDITORIAL_EASE,
            scrollTrigger: {
              trigger: node,
              start: "top 82%",
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-journey-card]").forEach((card) => {
        gsap.from(card, {
          x: 24,
          opacity: 0,
          duration: 0.72,
          ease: EDITORIAL_EASE,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
          },
        });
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
          className="relative mt-16 space-y-20 pl-7 sm:mt-20 sm:space-y-24 sm:pl-12"
        >
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1 top-2 w-[2px] bg-hairline"
          >
            <div data-spine-fill className="h-full w-full bg-accent" />
          </div>

          {EXPERIENCE_ENTRIES.map((entry) => (
            <article key={`${entry.company}-${entry.period}`} className="space-y-6">
              <div className="relative inline-block">
                <p
                  aria-hidden="true"
                  className="type-outline text-[clamp(2.8rem,1.6rem+5.2vw,6.4rem)] font-bold tracking-[-0.045em] leading-[0.95] select-none"
                >
                  {entry.yearMark}
                </p>
                <p
                  data-year-fill
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 text-[clamp(2.8rem,1.6rem+5.2vw,6.4rem)] font-bold tracking-[-0.045em] leading-[0.95] text-accent select-none"
                >
                  {entry.yearMark}
                </p>
                <span className="sr-only">{entry.period}</span>
              </div>

              <div
                data-journey-card
                className="grid grid-cols-1 gap-8 border-t border-hairline pt-7 lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <p className="text-xs font-medium text-accent">{entry.period}</p>
                  <h3 className="mt-2.5 text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">
                    {entry.company}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-muted sm:text-base">
                    {entry.role} · {entry.location}
                  </p>

                  <ul className="mt-5 flex flex-wrap gap-2">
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

                <div className="space-y-5 lg:col-span-8">
                  <p className="text-lg leading-[1.65] text-ink">
                    {entry.summary}
                  </p>

                  <ul className="space-y-2.5 text-[15px] leading-[1.65] text-ink/85">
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
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Education, Certifications, Leadership & Languages */}
        <div className="mt-28 grid grid-cols-1 gap-16 border-t border-hairline pt-20 lg:grid-cols-12">
          {/* Education (#5 confirmed from CV) */}
          <div className="lg:col-span-7">
            <h2 className="type-display text-ink text-[clamp(2rem,1.4rem+2.2vw,3.4rem)]">
              Education
            </h2>
            <ul className="mt-8 divide-y divide-hairline border-t border-hairline">
              {PROFILE.education.map((edu) => (
                <li
                  key={edu.degree}
                  className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-baseline"
                >
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-ink">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {edu.institution} · {edu.meta}
                    </p>
                  </div>
                  <span className="type-index shrink-0 text-accent">
                    {edu.period}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Certifications & Leadership / Languages */}
          <div className="space-y-12 lg:col-span-5">
            <div>
              <h2 className="type-display text-ink text-[clamp(2rem,1.4rem+2.2vw,3.4rem)]">
                Certifications
              </h2>
              <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PROFILE.certifications.map((cert) => (
                  <li
                    key={`${cert.issuer}-${cert.title}`}
                    className="rounded-2xl border border-hairline bg-surface p-4"
                  >
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                      {cert.issuer}
                    </span>
                    <span className="mt-1.5 block text-sm font-medium leading-snug text-ink">
                      {cert.title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 gap-8 border-t border-hairline pt-8 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-ink">
                  Leadership
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-[1.55] text-muted">
                  {PROFILE.leadership.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-ink">
                  Languages
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-[1.55] text-muted">
                  {PROFILE.languages.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
