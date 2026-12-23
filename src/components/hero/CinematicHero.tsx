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
 * Liquid-smooth scroll-controlled Canvas Silver MacBook Pro sequence.
 *
 * Uses continuous `requestAnimationFrame` inertia lerping (`display += (target - display) * 0.14`)
 * over 180 crisp WebP frames rendered from the single-shot Remotion composition
 * so even notched mouse-wheel scrolling glides like a cinema gimbal with zero jumps.
 */
export function CinematicHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftTextRef = useRef<HTMLDivElement | null>(null);
  const rightTextRef = useRef<HTMLDivElement | null>(null);
  const mobileTextRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const dissolveRef = useRef<HTMLDivElement | null>(null);

  const framesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(FRAME_COUNT).fill(null)
  );
  const targetFrameRef = useRef<number>(0);
  const displayFrameRef = useRef<number>(0);
  const lastDrawnRef = useRef<number>(-1);

  const [isDesktop, setIsDesktop] = useState(true);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;

    const findNearestLoaded = (idx: number): HTMLImageElement | null => {
      const list = framesRef.current;
      if (list[idx]?.complete && list[idx]!.naturalWidth > 0) return list[idx];
      for (let d = 1; d < FRAME_COUNT; d++) {
        if (idx - d >= 0 && list[idx - d]?.complete && list[idx - d]!.naturalWidth > 0) {
          return list[idx - d];
        }
        if (
          idx + d < FRAME_COUNT &&
          list[idx + d]?.complete &&
          list[idx + d]!.naturalWidth > 0
        ) {
          return list[idx + d];
        }
      }
      return null;
    };

    const renderFrame = (idx: number, force = false) => {
      if (cancelled) return;
      if (!force && idx === lastDrawnRef.current) return;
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
      if (img) {
        drawCover(ctx, img, targetW, targetH);
        lastDrawnRef.current = idx;
      }
    };

    // Inertia rAF loop: turns mouse-wheel and touch swipes into silky film motion
    const tick = () => {
      if (cancelled) return;
      const diff = targetFrameRef.current - displayFrameRef.current;
      if (Math.abs(diff) > 0.04) {
        displayFrameRef.current += diff * 0.16;
      } else {
        displayFrameRef.current = targetFrameRef.current;
      }
      const idx = Math.min(
        FRAME_COUNT - 1,
        Math.max(0, Math.round(displayFrameRef.current))
      );
      renderFrame(idx);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    // Progressive priority preload (frame 0 -> every 6th frame -> all remaining frames)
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
        if (idx === 0 && lastDrawnRef.current === -1) {
          renderFrame(0, true);
        }
      };
    });

    const stageEl = stageRef.current;
    const section = sectionRef.current;
    const onResize = () => {
      renderFrame(Math.round(displayFrameRef.current), true);
      if (isDesktop) ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize, { passive: true });
    let ro: ResizeObserver | undefined;
    if (stageEl && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => renderFrame(Math.round(displayFrameRef.current), true));
      ro.observe(stageEl);
    }

    if (!section || !stageEl) {
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        ro?.disconnect();
      };
    }

    // Mobile (<768px): pure sticky container scrub — zero scroll lock, native touch momentum
    if (!isDesktop) {
      const updateMobileScroll = () => {
        const rect = section.getBoundingClientRect();
        const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
        targetFrameRef.current = progress * (FRAME_COUNT - 1);

        if (mobileTextRef.current) {
          const textOp = 1 - Math.min(1, Math.max(0, (progress - 0.02) / 0.2));
          mobileTextRef.current.style.opacity = String(textOp);
          mobileTextRef.current.style.transform = `translate3d(0, ${(1 - textOp) * 16}px, 0)`;
        }
        if (cueRef.current) {
          cueRef.current.style.opacity = String(1 - Math.min(1, progress / 0.1));
        }
        if (canvasWrapRef.current) {
          const zoomProgress = Math.min(1, Math.max(0, (progress - 0.82) / 0.18));
          const s = 1 + zoomProgress * 0.24;
          canvasWrapRef.current.style.transform = `scale(${s})`;
        }
        if (dissolveRef.current) {
          const disProgress = Math.min(1, Math.max(0, (progress - 0.89) / 0.11));
          dissolveRef.current.style.opacity = String(disProgress);
        }
      };

      updateMobileScroll();
      window.addEventListener("scroll", updateMobileScroll, { passive: true });
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", updateMobileScroll);
        ro?.disconnect();
      };
    }

    ensureGsapRegistered();
    const gsapCtx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=200%",
          pin: stageEl,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetFrameRef.current = self.progress * (FRAME_COUNT - 1);
          },
        },
      });

      if (leftTextRef.current) {
        tl.to(
          leftTextRef.current,
          { opacity: 0, x: -42, ease: "power2.inOut", duration: 0.18 },
          0.02
        );
      }

      if (rightTextRef.current) {
        tl.to(
          rightTextRef.current,
          { opacity: 0, x: 42, ease: "power2.inOut", duration: 0.18 },
          0.02
        );
      }

      if (cueRef.current) {
        tl.to(cueRef.current, { opacity: 0, y: 10, duration: 0.09 }, 0);
      }

      if (canvasWrapRef.current) {
        tl.fromTo(
          canvasWrapRef.current,
          { scale: 1 },
          { scale: 1.24, ease: "power2.in", duration: 0.16, transformOrigin: "50% 48%" },
          0.84
        );
      }

      if (dissolveRef.current) {
        tl.fromTo(
          dissolveRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "power2.inOut", duration: 0.09 },
          0.91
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
      renderFrame(Math.round(displayFrameRef.current), true);
      handleHashScroll();
    };
    window.addEventListener("load", refresh);
    if (document.readyState === "complete") {
      handleHashScroll();
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", refresh);
      ro?.disconnect();
      gsapCtx.revert();
    };
  }, [isDesktop, prefersReduced]);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative bg-studio max-md:h-[205dvh]"
    >
      <div
        ref={stageRef}
        className="relative flex h-[100dvh] min-h-[540px] w-full items-center overflow-hidden bg-studio max-md:sticky max-md:top-0"
      >
        {/* Scale wrapper smoothly pushes past the laptop bezel into pure white on final scroll */}
        <div
          ref={canvasWrapRef}
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        >
          {/* Instant frame-0 poster layer beneath Canvas */}
          <img
            src={ASSET_MANIFEST.heroVideo.poster ?? ASSET_MANIFEST.portrait.fallbackSrc}
            alt={ASSET_MANIFEST.heroVideo.ariaLabel}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_45%]"
          />

          {/* Liquid-smooth 180-frame Canvas sequence on both desktop and mobile */}
          {!prefersReduced && (
            <canvas
              ref={canvasRef}
              aria-label={ASSET_MANIFEST.heroVideo.ariaLabel}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          )}
        </div>

        {/* Overlaid editorial split typography sitting cleanly in negative space */}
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
            <p className="mt-3 max-w-[185px] text-[11px] leading-[1.6] text-muted lg:max-w-[205px] lg:text-xs">
              AI Workflow &amp; Content Systems.
              <br />
              n8n · Vapi · Next.js · React · Node.js
            </p>
          </div>
        </div>

        {/* Mobile name overlay */}
        <div
          ref={mobileTextRef}
          className="pointer-events-none absolute inset-x-0 bottom-14 z-10 flex flex-col items-center px-5 text-center md:hidden"
        >
          <div className="rounded-2xl bg-canvas/75 px-4 py-2.5 backdrop-blur-md">
            <h1 className="type-display text-[clamp(1.85rem,6.8vw,2.5rem)] text-ink">
              Saif{" "}
              <span className="type-editorial-serif font-normal text-accent">
                Hossain.
              </span>
            </h1>
            <p className="mt-1 text-[11px] font-medium text-muted">
              AI Automation Specialist · Workflow Engineer
            </p>
          </div>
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
