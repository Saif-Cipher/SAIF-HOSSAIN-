"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "@/data/profile";
import { ASSET_MANIFEST } from "@/lib/asset-manifest";
import { ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const FRAME_COUNT = ASSET_MANIFEST.heroVideo.frameCount;

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number
) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (!imgW || !imgH) return;

  const imgRatio = imgW / imgH;
  const canvasRatio = canvasW / canvasH;
  let drawW = canvasW;
  let drawH = canvasH;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > canvasRatio) {
    drawH = canvasH;
    drawW = drawH * imgRatio;
    offsetX = (canvasW - drawW) / 2;
  } else {
    drawW = canvasW;
    drawH = drawW / imgRatio;
    offsetY = (canvasH - drawH) * 0.45;
  }

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

/**
 * Apple-style scroll-controlled 120-frame Canvas hero driven by the
 * Remotion-rendered 8s camera-orbit MP4 (public/videos/hero-intro.mp4).
 *
 * Why Canvas image sequence:
 *   - 120 WebP frames total only ~1.77 MB (15 KB/frame)
 *   - Zero HTTP 206 byte-range stalls, zero video.currentTime seek locks
 *   - Instantaneous 60fps forward AND reverse scrubbing on every browser
 */
export function CinematicHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftTextRef = useRef<HTMLDivElement | null>(null);
  const rightTextRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const dissolveRef = useRef<HTMLDivElement | null>(null);

  const framesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(FRAME_COUNT).fill(null)
  );
  const currentFrameRef = useRef<number>(0);

  const [isDesktop, setIsDesktop] = useState(true);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Preload 120 compressed WebP frames & draw synchronously to Canvas
  useEffect(() => {
    if (!isDesktop || prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let cancelled = false;

    const findNearestLoaded = (idx: number): HTMLImageElement | null => {
      const list = framesRef.current;
      if (list[idx]?.complete && list[idx]!.naturalWidth > 0) return list[idx];
      for (let d = 1; d < FRAME_COUNT; d++) {
        const back = idx - d;
        if (back >= 0 && list[back]?.complete && list[back]!.naturalWidth > 0) {
          return list[back];
        }
        const fwd = idx + d;
        if (fwd < FRAME_COUNT && list[fwd]?.complete && list[fwd]!.naturalWidth > 0) {
          return list[fwd];
        }
      }
      return null;
    };

    const renderFrame = (idx: number) => {
      if (cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || window.innerWidth;
      const cssH = canvas.clientHeight || window.innerHeight;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const img = findNearestLoaded(idx);
      if (img) drawCover(ctx, img, targetW, targetH);
    };

    // Load frame 1 immediately, then load remaining 119 frames in priority order
    // (every 6th frame first so coarse orbit works instantly even on slow links, then fill gaps!)
    const order: number[] = [0];
    for (let i = 6; i < FRAME_COUNT; i += 6) order.push(i);
    for (let i = 0; i < FRAME_COUNT; i++) {
      if (i % 6 !== 0) order.push(i);
    }

    order.forEach((idx) => {
      if (framesRef.current[idx]) return;
      const img = new window.Image();
      img.decoding = "async";
      img.src = ASSET_MANIFEST.heroVideo.framePath(idx + 1);
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        if (idx === 0 && currentFrameRef.current === 0) {
          renderFrame(0);
        } else if (Math.abs(idx - currentFrameRef.current) <= 2) {
          renderFrame(currentFrameRef.current);
        }
      };
    });

    const onResize = () => renderFrame(currentFrameRef.current);
    window.addEventListener("resize", onResize, { passive: true });

    ensureGsapRegistered();
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) {
      return () => {
        cancelled = true;
        window.removeEventListener("resize", onResize);
      };
    }

    const gsapCtx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=145%",
          pin: stage,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              FRAME_COUNT - 1,
              Math.max(0, Math.round(self.progress * (FRAME_COUNT - 1)))
            );
            if (idx !== currentFrameRef.current) {
              currentFrameRef.current = idx;
              renderFrame(idx);
            }
          },
        },
      });

      if (leftTextRef.current) {
        tl.to(
          leftTextRef.current,
          { opacity: 0, x: -40, ease: "power2.inOut", duration: 0.24 },
          0.04
        );
      }

      if (rightTextRef.current) {
        tl.to(
          rightTextRef.current,
          { opacity: 0, x: 40, ease: "power2.inOut", duration: 0.24 },
          0.04
        );
      }

      if (cueRef.current) {
        tl.to(cueRef.current, { opacity: 0, y: 10, duration: 0.12 }, 0);
      }

      if (dissolveRef.current) {
        tl.fromTo(
          dissolveRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "power2.inOut", duration: 0.08 },
          0.92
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
      renderFrame(currentFrameRef.current);
      handleHashScroll();
    };
    window.addEventListener("load", refresh);
    if (document.readyState === "complete") {
      handleHashScroll();
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", refresh);
      gsapCtx.revert();
    };
  }, [isDesktop, prefersReduced]);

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
        {/* Instant frame-0 poster layer beneath Canvas so first paint is immediate */}
        <img
          src={ASSET_MANIFEST.heroVideo.poster ?? ASSET_MANIFEST.portrait.fallbackSrc}
          alt={ASSET_MANIFEST.heroVideo.ariaLabel}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_45%]"
        />

        {/* Scroll-controlled 120-frame Canvas sequence (zero seek stalls, instant reverse!) */}
        {isDesktop && !prefersReduced && (
          <canvas
            ref={canvasRef}
            aria-label={ASSET_MANIFEST.heroVideo.ariaLabel}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        )}

        {/* Overlaid editorial split typography matching the reference video */}
        <div className="relative z-10 mx-auto grid w-full max-w-[1480px] grid-cols-1 items-center gap-4 px-5 md:grid-cols-12 md:px-8 lg:px-12">
          <div ref={leftTextRef} className="hidden md:col-span-3 md:block">
            <div className="mb-3 h-px w-8 bg-accent" aria-hidden="true" />
            <h1 className="text-ink">
              <span className="type-display block text-[clamp(2.2rem,1.2rem+2.4vw,4.6rem)] leading-[0.94]">
                {PROFILE.firstName}
              </span>
              <span className="type-editorial-serif block text-accent text-[clamp(2.45rem,1.35rem+2.7vw,5.1rem)] leading-[0.96]">
                {PROFILE.lastName}.
              </span>
            </h1>
          </div>

          <div className="hidden md:col-span-6 md:block" aria-hidden="true" />

          <div
            ref={rightTextRef}
            className="hidden md:col-span-3 md:flex md:flex-col md:items-end md:text-right"
          >
            <p className="text-[clamp(1.05rem,0.8rem+0.8vw,1.7rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-ink">
              AI Automation
              <span className="type-editorial-serif block text-[1.15em] font-normal text-ink/85">
                Engineer
              </span>
            </p>
            <p className="mt-3 max-w-[205px] text-[11px] leading-[1.6] text-muted lg:max-w-[230px] lg:text-xs">
              AI Workflow Engineer · AI Content Systems Developer.
              n8n, Vapi, Next.js, React, Tailwind CSS, Node.js.
            </p>
          </div>
        </div>

        {/* Mobile name overlay */}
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
