"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowDownRight } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { ASSET_MANIFEST } from "@/lib/asset-manifest";
import { ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScrollVideo } from "@/hooks/useScrollVideo";

const STAGES = [
  { label: "Frame 01", note: "Front desk perspective" },
  { label: "Frame 02", note: "Camera push to screen" },
  { label: "Frame 03", note: "Enter portfolio" },
] as const;

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const titleGroupRef = useRef<HTMLDivElement | null>(null);
  const viewportFrameRef = useRef<HTMLDivElement | null>(null);
  const screenGlowRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);

  const prefersReduced = useReducedMotion();
  const hasVideo = Boolean(ASSET_MANIFEST.heroVideo.src);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useScrollVideo(videoRef, {
    src: ASSET_MANIFEST.heroVideo.src,
    progress: scrollProgress,
    enabled: !prefersReduced && hasVideo && isDesktop,
  });

  useEffect(() => {
    if (prefersReduced || !isDesktop) {
      setScrollProgress(0);
      setActiveStage(0);
      return;
    }

    ensureGsapRegistered();
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=115%",
          pin: stage,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            setScrollProgress(p);
            setActiveStage(p < 0.35 ? 0 : p < 0.72 ? 1 : 2);
          },
        },
      });

      if (progressBarRef.current) {
        tl.to(progressBarRef.current, { scaleX: 1, ease: "none", duration: 1 }, 0);
      }

      if (cueRef.current) {
        tl.to(cueRef.current, { opacity: 0, y: -12, ease: "power2.out", duration: 0.2 }, 0);
      }

      if (titleGroupRef.current) {
        tl.to(
          titleGroupRef.current,
          {
            opacity: 0,
            y: -36,
            scale: 0.96,
            ease: "power2.inOut",
            duration: 0.38,
          },
          0.1
        );
      }

      if (viewportFrameRef.current) {
        tl.fromTo(
          viewportFrameRef.current,
          {
            scale: 0.95,
            y: 12,
            borderRadius: "10px",
          },
          {
            scale: 1.12,
            y: -52,
            borderRadius: "2px",
            ease: "power2.inOut",
            duration: 0.56,
          },
          0.18
        ).to(
          viewportFrameRef.current,
          {
            scale: 1.62,
            y: -78,
            ease: "power2.in",
            duration: 0.26,
          },
          0.74
        );
      }

      if (screenGlowRef.current) {
        tl.fromTo(
          screenGlowRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "power2.inOut", duration: 0.2 },
          0.8
        );
      }
    }, section);

    // Ensure hash deep links (e.g. /#selected-work) scroll accurately after pin setup
    const handleHashScroll = () => {
      if (!window.location.hash) return;
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          target.scrollIntoView({ behavior: "auto" });
        });
      }
    };

    const refresh = () => {
      ScrollTrigger.refresh();
      handleHashScroll();
    };
    window.addEventListener("load", refresh);
    if (document.readyState === "complete") {
      handleHashScroll();
    }
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [prefersReduced, isDesktop]);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative bg-canvas pt-16"
    >
      <div
        ref={stageRef}
        className="relative flex h-[calc(100dvh-4rem)] min-h-[540px] w-full flex-col justify-between overflow-hidden bg-canvas hero-grid-bg"
      >
        {/* Optional drop-in scroll-controlled video layer (auto-activates when hero-intro.mp4 is configured) */}
        {hasVideo && (
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-canvas">
            <video
              ref={videoRef}
              muted
              playsInline
              preload="metadata"
              poster={ASSET_MANIFEST.heroVideo.poster ?? undefined}
              aria-label={ASSET_MANIFEST.heroVideo.ariaLabel}
              className="h-full w-full object-cover"
            >
              <source src={ASSET_MANIFEST.heroVideo.src ?? undefined} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-canvas/30" aria-hidden="true" />
          </div>
        )}

        {/* Top editorial metadata strip */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-start justify-between gap-6 px-5 pt-4 sm:px-8 sm:pt-5 lg:px-12">
          <div className="flex flex-col gap-0.5">
            <span className="type-index text-muted">Portfolio Monograph</span>
            <span className="type-index text-ink">{PROFILE.location}</span>
          </div>

          <div className="hidden items-center gap-6 sm:flex">
            {STAGES.map((st, idx) => (
              <div
                key={st.label}
                className="flex items-center gap-2 transition-opacity duration-300"
                style={{ opacity: activeStage === idx ? 1 : 0.35 }}
              >
                <span
                  className={
                    activeStage === idx
                      ? "h-1.5 w-1.5 rounded-full bg-accent"
                      : "h-1.5 w-1.5 rounded-full bg-ink/40"
                  }
                  aria-hidden="true"
                />
                <span className="type-index text-ink">{st.label}</span>
              </div>
            ))}
          </div>

          <a
            href="#selected-work"
            className="editorial-link type-index min-h-9 text-ink hover:text-accent"
          >
            19 Works
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Center stage — Monumental typography + architectural screen portal */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-5 py-3 sm:px-8 lg:px-12">
          <div
            ref={titleGroupRef}
            className="flex w-full flex-col items-center text-center"
          >
            <p className="type-hand mb-1.5 text-[clamp(1.2rem,1rem+0.7vw,1.65rem)] -rotate-2">
              automation meets art direction
            </p>

            <h1 className="type-display w-full text-ink text-[clamp(2.9rem,1.8rem+5.2vw,6.1rem)]">
              <span className="block leading-[0.9]">SAIF</span>
              <span className="block leading-[0.92]">
                <span className="type-editorial-serif font-normal tracking-[-0.02em] text-ink">
                  Hossain
                </span>
                <span className="text-accent">.</span>
              </span>
            </h1>

            <p className="mt-3 max-w-[660px] text-balance text-[clamp(0.88rem,0.8rem+0.32vw,1.04rem)] font-medium tracking-[-0.01em] text-muted">
              {PROFILE.positioning}
            </p>
          </div>

          {/* Architectural laptop-screen portal that expands smoothly into #intro on scroll */}
          {!hasVideo && (
            <div
              ref={viewportFrameRef}
              className="relative mt-5 hidden w-full max-w-[490px] border border-ink/18 bg-surface p-2.5 shadow-[0_24px_72px_rgba(17,17,17,0.08)] md:block lg:max-w-[540px]"
              aria-hidden="true"
            >
              {/* Laptop screen bezel top bar */}
              <div className="mb-2 flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-ink/25" />
                  <span className="h-2 w-2 rounded-full bg-ink/25" />
                  <span className="h-2 w-2 rounded-full bg-accent" />
                </div>
                <span className="type-index text-[10px] text-muted">
                  macbook // sequence ready
                </span>
                <span className="type-index text-[10px] text-muted">
                  {String(Math.round(scrollProgress * 100)).padStart(3, "0")}%
                </span>
              </div>

              {/* Inner viewport echoing the next section ("inside the laptop") */}
              <div className="relative flex aspect-[16/8.6] flex-col justify-between overflow-hidden border border-hairline bg-canvas p-5">
                <div className="flex items-center justify-between">
                  <span className="type-index text-[10px] text-muted">00 / Intro</span>
                  <span className="type-hand text-lg text-accent">enter →</span>
                </div>

                <div className="max-w-[380px]">
                  <p className="font-sans text-lg font-bold leading-[1.1] tracking-[-0.03em] text-ink lg:text-xl">
                    I build{" "}
                    <span className="type-editorial-serif font-normal text-accent">
                      AI-powered
                    </span>{" "}
                    workflows, automation systems, and digital experiences.
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-hairline pt-2.5">
                  <span className="type-index text-[10px] text-muted">
                    7 Automation · 4 Web · 8 Video
                  </span>
                  <span className="h-1.5 w-14 bg-ink/10">
                    <span
                      className="block h-full bg-accent transition-[width] duration-150"
                      style={{ width: `${Math.max(12, Math.round(scrollProgress * 100))}%` }}
                    />
                  </span>
                </div>
              </div>

              {/* Minimal MacBook deck edge */}
              <div className="mx-auto mt-2 h-1.5 w-28 rounded-full bg-ink/15" />
            </div>
          )}

          {/* Mobile compact intro CTA */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 md:hidden">
            <a
              href="#selected-work"
              className="inline-flex min-h-11 items-center gap-2 bg-ink px-5 text-xs font-medium uppercase tracking-[0.14em] text-canvas"
            >
              View Selected Work
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#intro"
              className="inline-flex min-h-11 items-center gap-2 border border-hairline px-5 text-xs font-medium uppercase tracking-[0.14em] text-ink"
            >
              Introduction
            </a>
          </div>
        </div>

        {/* Bottom scroll cue & progress hairline */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-end justify-between px-5 pb-4 sm:px-8 sm:pb-5 lg:px-12">
          <div className="flex items-center gap-4">
            <span className="type-index text-[11px] text-muted">
              {hasVideo ? "Scroll-synced film" : "Scroll-choreographed stage"}
            </span>
          </div>

          <div
            ref={cueRef}
            className="flex flex-col items-center gap-1"
          >
            <span className="type-index text-[11px] text-ink">Scroll to Enter</span>
            <div className="relative flex h-6 w-px justify-center bg-hairline">
              <div className="scroll-cue-line h-full w-px bg-accent" />
            </div>
            <ArrowDown className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <a
              href="#intro"
              className="editorial-link type-index min-h-8 text-[11px] text-muted hover:text-ink"
            >
              Skip intro
            </a>
          </div>
        </div>

        {/* Seamless pure white dissolve into #intro on final push-in */}
        <div
          ref={screenGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-canvas opacity-0"
        />

        {/* Hairline scroll progress indicator */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-30 h-[2px] bg-hairline"
        >
          <div
            ref={progressBarRef}
            className="h-full origin-left bg-accent"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
