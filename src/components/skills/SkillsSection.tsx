"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SKILL_GROUPS } from "@/data/skills";
import { SkillIcon } from "@/components/shared/SkillIcon";
import { ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Reference-video-matched alternating card deck:
 *  - Cards alternate Obsidian (#111111), Vibrant Red (#E50914), and Warm Cream (#F4F2EE)
 *  - Desktop: pinned horizontal scroll track with "01 / 06" counter and red progress line
 *  - Mobile / reduced motion: clean stacked cards
 *  - Zero invented proficiency ratings or percentages
 */
const CARD_THEMES = [
  "bg-surface text-ink border border-hairline",
  "bg-ink text-white",
  "bg-accent text-white",
  "bg-ink text-white",
  "bg-surface text-ink border border-hairline",
  "bg-accent text-white",
] as const;

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isDesktop || prefersReduced) {
      setActiveIndex(0);
      setProgress(0);
      return;
    }

    ensureGsapRegistered();
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const ctx = gsap.context(() => {
      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 96);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(900, getScrollAmount() * 1.05)}`,
          pin: true,
          scrub: 0.45,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setProgress(self.progress);
            const idx = Math.min(
              SKILL_GROUPS.length - 1,
              Math.floor(self.progress * SKILL_GROUPS.length)
            );
            setActiveIndex(idx);
          },
        },
      });
    }, section);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [isDesktop, prefersReduced]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative overflow-hidden border-t border-hairline bg-canvas py-20 lg:flex lg:min-h-[100dvh] lg:flex-col lg:justify-center lg:py-0"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:px-12 lg:pb-10">
        <h2
          id="skills-heading"
          className="type-display text-ink text-[clamp(2.3rem,1.4rem+3.2vw,4.6rem)]"
        >
          Tools &amp;{" "}
          <span className="type-editorial-serif font-normal text-accent">
            Craft
          </span>
        </h2>

        {/* Live deck counter & red progress line on desktop */}
        <div className="hidden items-center gap-5 lg:flex">
          <span className="type-index text-ink tabular-nums">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(SKILL_GROUPS.length).padStart(2, "0")}
          </span>
          <div className="h-[2px] w-44 bg-hairline">
            <div
              className="h-full bg-accent transition-[width] duration-150"
              style={{
                width: `${Math.max(16, Math.round(progress * 100))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Horizontal pinned deck on desktop, vertical stack on mobile */}
      <div
        ref={trackRef}
        className="mt-10 flex flex-col gap-6 px-5 sm:px-8 lg:mt-0 lg:flex-row lg:items-stretch lg:gap-7 lg:pl-12 lg:pr-24 lg:will-change-transform"
      >
        {SKILL_GROUPS.map((group, idx) => {
          const isDarkOrRed = idx === 1 || idx === 2 || idx === 3 || idx === 5;
          const isRed = idx === 2 || idx === 5;
          return (
            <article
              key={group.category}
              className={cn(
                "flex min-h-[340px] flex-col justify-between rounded-2xl p-8 transition-transform duration-300 sm:p-10 lg:h-[54dvh] lg:min-h-[410px] lg:w-[440px] lg:shrink-0",
                CARD_THEMES[idx % CARD_THEMES.length]
              )}
            >
              <div className="flex items-start justify-between">
                <span
                  className={cn(
                    "type-editorial-serif text-[clamp(3.2rem,2.4rem+2.2vw,4.8rem)] leading-none",
                    isRed
                      ? "text-white/90"
                      : isDarkOrRed
                      ? "text-accent"
                      : "text-accent"
                  )}
                >
                  {group.index}
                </span>
                <span
                  className={cn(
                    "type-index text-[10px]",
                    isDarkOrRed ? "text-white/60" : "text-muted"
                  )}
                >
                  {group.items.length} tools
                </span>
              </div>

              <div>
                <h3 className="text-[clamp(1.7rem,1.3rem+1.1vw,2.4rem)] font-bold tracking-[-0.035em] leading-[1.06]">
                  {group.category}
                </h3>

                <ul className="mt-6 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <li
                      key={skill.name}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium",
                        isRed
                          ? "bg-white/16 text-white"
                          : isDarkOrRed
                          ? "bg-white/10 text-white"
                          : "bg-canvas text-ink border border-hairline"
                      )}
                    >
                      <SkillIcon
                        iconKey={skill.iconKey}
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span>{skill.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
