"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PROFILE } from "@/data/profile";
import { ASSET_MANIFEST } from "@/lib/asset-manifest";
import { EDITORIAL_EASE, ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    ensureGsapRegistered();
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Giant faint outlined name drifting behind section
      gsap.to("[data-about-bg-name]", {
        xPercent: -10,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Portrait slit-reveal: opens from a thin vertical slit while zooming & straightening
      gsap.fromTo(
        "[data-portrait-clip]",
        { clipPath: "inset(0 36% 0 36%)", scale: 1.12, rotate: -1.8 },
        {
          clipPath: "inset(0 0% 0 0%)",
          scale: 1,
          rotate: 0,
          duration: 1.05,
          ease: EDITORIAL_EASE,
          scrollTrigger: {
            trigger: "[data-portrait-wrap]",
            start: "top 80%",
            once: true,
          },
        }
      );

      // Vibrant red offset frame slides out behind portrait
      gsap.fromTo(
        "[data-portrait-frame]",
        { x: 0, y: 0, opacity: 0 },
        {
          x: 18,
          y: 18,
          opacity: 1,
          duration: 0.9,
          delay: 0.15,
          ease: EDITORIAL_EASE,
          scrollTrigger: {
            trigger: "[data-portrait-wrap]",
            start: "top 80%",
            once: true,
          },
        }
      );

      // Divider lines draw themselves in
      gsap.utils.toArray<HTMLElement>("[data-draw-rule]").forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: "left center",
            duration: 0.85,
            ease: EDITORIAL_EASE,
            scrollTrigger: {
              trigger: rule,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative scroll-mt-20 overflow-hidden bg-canvas py-24 sm:py-32 lg:py-40"
    >
      {/* Giant faint outlined background name drifting softly */}
      <div
        data-about-bg-name
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-0 whitespace-nowrap text-[clamp(5.5rem,3rem+11vw,14rem)] font-bold tracking-[-0.04em] leading-none opacity-45 select-none"
      >
        <span className="type-outline">Saif Hossain · Saif Hossain · </span>
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Portrait with slit reveal & crimson backing frame */}
          <div className="lg:col-span-5" data-portrait-wrap>
            <div className="relative mx-auto max-w-[min(440px,calc(100%-18px))]">
              <div
                data-portrait-frame
                aria-hidden="true"
                className="absolute inset-0 bg-accent"
              />
              <figure
                data-portrait-clip
                className="relative aspect-[3/4] w-full overflow-hidden bg-surface shadow-xl transition-transform duration-300 active:scale-[0.99]"
              >
                <img
                  src={ASSET_MANIFEST.portrait.src ?? ASSET_MANIFEST.portrait.fallbackSrc}
                  alt={ASSET_MANIFEST.portrait.alt}
                  width={ASSET_MANIFEST.portrait.width}
                  height={ASSET_MANIFEST.portrait.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_18%]"
                />
              </figure>
            </div>
          </div>

          {/* Editorial bio */}
          <div className="lg:col-span-7 lg:pl-4">
            <h2
              id="about-heading"
              className="type-display text-ink text-[clamp(2.3rem,1.4rem+3.2vw,4.6rem)] leading-[1.01]"
            >
              From the{" "}
              <span className="type-editorial-serif font-normal text-accent">
                workflow
              </span>
              <span className="block">to the last pixel.</span>
            </h2>

            <div data-draw-rule className="my-8 h-px w-full bg-hairline" />

            <p className="max-w-[60ch] text-lg leading-[1.68] text-ink sm:text-xl">
              {PROFILE.aboutFirstPerson}
            </p>

            <p className="mt-5 max-w-[60ch] text-[15px] leading-[1.78] text-muted">
              {PROFILE.aboutDetails}
            </p>

            <div data-draw-rule className="my-8 h-px w-full bg-hairline" />

            <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <dt className="type-index text-muted">Base</dt>
                <dd className="mt-1.5 text-base font-semibold text-ink">
                  {PROFILE.location}
                </dd>
              </div>
              <div>
                <dt className="type-index text-muted">Core Discipline</dt>
                <dd className="mt-1.5 text-base font-semibold text-ink">
                  AI Automation &amp; Workflow Engineering
                </dd>
              </div>
              <div>
                <dt className="type-index text-muted">Creative Side</dt>
                <dd className="mt-1.5 text-base font-semibold text-ink">
                  Web Experiences &amp; Video Production
                </dd>
              </div>
              <div>
                <dt className="type-index text-muted">Portfolio Scope</dt>
                <dd className="mt-1.5 text-base font-semibold text-ink">
                  7 Automation · 4 Web · 8 Video Categories
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
