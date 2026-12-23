"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "@/data/profile";
import { ASSET_MANIFEST } from "@/lib/asset-manifest";
import { ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScrollVideo } from "@/hooks/useScrollVideo";

/**
 * Reference-video-matched full-bleed studio hero:
 *  - Seamless #F3F2EE studio canvas (zero top metadata strip, zero grid lines)
 *  - Left negative space: subtle dash + "Saif" / italic red "Hossain."
 *  - Center: scroll-scrubbed Remotion MP4 rendered from Saif's real portrait
 *  - Right negative space: "AI Automation / Engineer" + concise verified tool list
 *  - Bottom center: minimal "SCROLL TO ENTER"
 *  - Forward scrolling advances & pushes straight into pure #FFFFFF;
 *    reverse scrolling smoothly rewinds to frame 0.
 */
export function CinematicHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const leftTextRef = useRef<HTMLDivElement | null>(null);
  const rightTextRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dissolveRef = useRef<HTMLDivElement | null>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);
  const prefersReduced = useReducedMotion();
  const videoSrc = ASSET_MANIFEST.heroVideo.src;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useScrollVideo(videoRef, {
    src: videoSrc,
    progress: scrollProgress,
    enabled: !prefersReduced && Boolean(videoSrc) && isDesktop,
  });

  useEffect(() => {
    if (prefersReduced || !isDesktop) {
      setScrollProgress(0);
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
          end: "+=140%",
          pin: stage,
          scrub: 0.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setScrollProgress(self.progress);
          },
        },
      });

      if (leftTextRef.current) {
        tl.to(
          leftTextRef.current,
          { opacity: 0, x: -36, ease: "power2.inOut", duration: 0.36 },
          0.08
        );
      }

      if (rightTextRef.current) {
        tl.to(
          rightTextRef.current,
          { opacity: 0, x: 36, ease: "power2.inOut", duration: 0.36 },
          0.08
        );
      }

      if (cueRef.current) {
        tl.to(cueRef.current, { opacity: 0, y: 10, duration: 0.16 }, 0);
      }

      if (dissolveRef.current) {
        tl.fromTo(
          dissolveRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "power2.inOut", duration: 0.16 },
          0.84
        );
      }
    }, section);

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
    if (document.readyState === "complete") handleHashScroll();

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
      className="relative bg-studio"
    >
      <div
        ref={stageRef}
        className="relative flex h-[100dvh] min-h-[580px] w-full items-center overflow-hidden bg-studio"
      >
        {/* Full-bleed scroll-controlled Remotion MP4 (all-intraframe H.264 for zero-lag reverse scrubbing) */}
        {videoSrc && isDesktop && !prefersReduced ? (
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            poster={ASSET_MANIFEST.heroVideo.poster ?? undefined}
            aria-label={ASSET_MANIFEST.heroVideo.ariaLabel}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        ) : (
          /* Mobile / reduced-motion crisp studio portrait fallback */
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-studio">
            <div className="relative h-[66dvh] max-h-[560px] aspect-[3/4] overflow-hidden border-[6px] border-white shadow-[18px_18px_0_#E50914]">
              <img
                src={ASSET_MANIFEST.portrait.src ?? ASSET_MANIFEST.portrait.fallbackSrc}
                alt={ASSET_MANIFEST.portrait.alt}
                className="h-full w-full object-cover object-[50%_18%]"
              />
            </div>
          </div>
        )}

        {/* Overlaid editorial split typography matching the reference video */}
        <div className="relative z-10 mx-auto grid w-full max-w-[1480px] grid-cols-1 items-center gap-8 px-6 md:grid-cols-12 md:px-10 lg:px-14">
          {/* Left: bold near-black + vibrant red italic serif */}
          <div
            ref={leftTextRef}
            className="hidden md:col-span-4 md:block"
          >
            <div className="mb-4 h-px w-8 bg-accent" aria-hidden="true" />
            <h1 className="text-ink">
              <span className="type-display block text-[clamp(2.8rem,1.6rem+3.4vw,5.4rem)] leading-[0.94]">
                {PROFILE.firstName}
              </span>
              <span className="type-editorial-serif block text-accent text-[clamp(3.1rem,1.8rem+3.8vw,6rem)] leading-[0.96]">
                {PROFILE.lastName}.
              </span>
            </h1>
          </div>

          {/* Center spacer — lets the real portrait/video breathe */}
          <div className="hidden md:col-span-4 md:block" aria-hidden="true" />

          {/* Right: concise verified role & tools */}
          <div
            ref={rightTextRef}
            className="hidden md:col-span-4 md:flex md:flex-col md:items-end md:text-right"
          >
            <p className="text-[clamp(1.25rem,0.95rem+0.9vw,1.9rem)] font-semibold tracking-[-0.03em] leading-[1.05] text-ink">
              AI Automation
              <span className="type-editorial-serif block text-[1.15em] font-normal text-ink/85">
                Engineer
              </span>
            </p>
            <p className="mt-4 max-w-[260px] text-xs leading-[1.65] text-muted">
              AI Workflow Engineer · AI Content Systems Developer.
              n8n, Vapi, Next.js, React, Tailwind CSS, Node.js.
            </p>
          </div>
        </div>

        {/* Mobile name overlay below portrait */}
        <div className="pointer-events-none absolute inset-x-0 bottom-14 z-10 flex flex-col items-center px-6 text-center md:hidden">
          <h1 className="type-display text-4xl text-ink">
            Saif{" "}
            <span className="type-editorial-serif font-normal text-accent">
              Hossain.
            </span>
          </h1>
          <p className="mt-1.5 text-xs font-medium text-muted">
            AI Automation Specialist · Workflow Engineer
          </p>
        </div>

        {/* Minimal bottom Scroll to Enter cue */}
        <div
          ref={cueRef}
          className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center md:bottom-7"
        >
          <span className="type-index text-[10px] tracking-[0.22em] text-ink/60">
            Scroll to enter
          </span>
        </div>

        {/* Seamless pure #FFFFFF dissolve into Section 01 */}
        <div
          ref={dissolveRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-canvas opacity-0"
        />
      </div>
    </section>
  );
}
