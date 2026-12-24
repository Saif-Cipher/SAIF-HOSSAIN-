"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GraduationCap, Pause, Play } from "lucide-react";
import { PROFILE, type EducationEntry } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface EduCardSpec {
  id: string;
  shortLabel: string;
  badge: string;
  entry: EducationEntry;
  theme: "crimson" | "pearl" | "navy";
  asciiRows: string[];
}

function buildAsciiBlock(entry: EducationEntry, badge: string): string[] {
  const tokens = [
    `DEGREE::${entry.degree.toUpperCase()}`,
    `INST::${entry.institution.toUpperCase()}`,
    `TERM::${entry.period.toUpperCase()}`,
    `META::${entry.meta.toUpperCase()}`,
    `TAG::${badge}`,
  ];
  const charset = "ABCDEF0123456789/\\|=+*<>[]{}#";
  const rows: string[] = [];
  for (let r = 0; r < 14; r++) {
    if (r % 3 === 1) {
      const tok = tokens[Math.floor(r / 3) % tokens.length];
      rows.push((`> ${tok} // ` + "0x4F 9A 7C :: VERIFIED_RECORD").slice(0, 44));
      continue;
    }
    let line = "";
    for (let c = 0; c < 44; c++) {
      const idx = (r * 37 + c * 13 + entry.institution.length * 7) % charset.length;
      line += charset[idx];
    }
    rows.push(line);
  }
  return rows;
}

const EDU_CARDS: EduCardSpec[] = [
  {
    id: "cu-bss",
    shortLabel: "CU · BSS",
    badge: "POLITICAL SCIENCE",
    entry: PROFILE.education[0],
    theme: "crimson",
    asciiRows: buildAsciiBlock(PROFILE.education[0], "BSS_HONORS_CU"),
  },
  {
    id: "htdc-hsc",
    shortLabel: "HSC · 4.92",
    badge: "HIGHER SECONDARY",
    entry: PROFILE.education[1],
    theme: "pearl",
    asciiRows: buildAsciiBlock(PROFILE.education[1], "HSC_GPA_4.92"),
  },
  {
    id: "ccpc-ssc",
    shortLabel: "SSC · 4.89",
    badge: "SECONDARY SCHOOL",
    entry: PROFILE.education[2],
    theme: "navy",
    asciiRows: buildAsciiBlock(PROFILE.education[2], "SSC_GPA_4.89"),
  },
];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  crimson: boolean;
}

interface Bokeh {
  x: number;
  y: number;
  vx: number;
  r: number;
  alpha: number;
}

/**
 * Scanner Card Stream for Education inspired by @rahil1202/components/scanner-card-stream:
 *   - Flowing glossy academic credential cards split live under a central laser scanner beam
 *   - Dual-layer CSS `clip-path` reveals left-side flickering ASCII matrix as right-side card scans
 *   - Lightweight 2D Canvas renders directional laser sparks & ambient drifting particles
 *   - Supports tap/drag scrubbing, Pause/Play toggle, and quick degree pill jump/inspect
 *   - Automatically resizes via ResizeObserver down to 320px viewports and pauses when offscreen
 */
export function EducationScannerStream() {
  const prefersReduced = useReducedMotion();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const normalCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const asciiCardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [stageWidth, setStageWidth] = useState(560);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  // Repeat 3x (9 cards total) for seamless infinite stream wrapping
  const streamItems = useMemo(
    () => [...EDU_CARDS, ...EDU_CARDS, ...EDU_CARDS],
    []
  );

  // Responsive card dimensions fitting cleanly inside both desktop column & 320px mobile
  const cardW = Math.round(Math.max(226, Math.min(316, stageWidth * 0.64)));
  const cardH = Math.round(cardW * 0.61);
  const gap = stageWidth < 400 ? 24 : 36;
  const stepSpan = cardW + gap;
  const setWidth = EDU_CARDS.length * stepSpan;

  const animState = useRef({
    offsetX: -120,
    velocity: -0.58,
    dragging: false,
    dragStartX: 0,
    dragStartOffset: 0,
    lastPointerX: 0,
    beamActive: true,
    sparks: [] as Spark[],
    bokeh: [] as Bokeh[],
    lastTick: 0,
    lastReportedIdx: 0,
  });

  // Measure container width dynamically
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const w = el.clientWidth || 560;
      setStageWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Observe visibility to save offscreen CPU/GPU
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Seed subtle ambient drifting particles cleanly when stageWidth changes
  useEffect(() => {
    const list: Bokeh[] = [];
    const height = Math.max(200, cardH + 44);
    for (let i = 0; i < 18; i++) {
      list.push({
        x: (i * 53) % Math.max(1, stageWidth),
        y: (i * 29) % height,
        vx: -0.25 - (i % 4) * 0.12,
        r: 1 + (i % 3) * 0.8,
        alpha: 0.14 + (i % 4) * 0.06,
      });
    }
    animState.current.bokeh = list;
  }, [stageWidth, cardH]);

  // Keep offsetX centered nicely on initial mount
  useEffect(() => {
    animState.current.offsetX = Math.round(stageWidth * 0.5 - cardW * 0.5);
  }, [stageWidth, cardW]);

  const updateFrameDomRef = useRef<(() => void) | null>(null);

  const jumpToCard = useCallback(
    (cardIdx: number) => {
      setActiveCardIdx(cardIdx);
      animState.current.lastReportedIdx = cardIdx;
      const middleIndex = EDU_CARDS.length + cardIdx;
      const targetOffset = stageWidth / 2 - (middleIndex * stepSpan + cardW * 0.52);
      animState.current.offsetX = targetOffset;
      animState.current.velocity = 0;
      updateFrameDomRef.current?.();
    },
    [stageWidth, stepSpan, cardW]
  );

  // Core animation + live beam clip + 2D sparks loop
  useEffect(() => {
    if (!inView) return;
    let rafId = 0;

    const applyClipsAndBeam = (beamX: number) => {
      const s = animState.current;
      let touchingBeam = false;
      let closestIdx = s.lastReportedIdx;
      let bestDist = Infinity;

      for (let i = 0; i < streamItems.length; i++) {
        const left = s.offsetX + i * stepSpan;
        const right = left + cardW;
        const cardCenter = left + cardW / 2;
        const dist = Math.abs(cardCenter - beamX);
        if (dist < bestDist) {
          bestDist = dist;
          closestIdx = i % EDU_CARDS.length;
        }

        const normalEl = normalCardRefs.current[i];
        const asciiEl = asciiCardRefs.current[i];
        let clipPct = 0;

        if (right <= beamX) {
          clipPct = 100;
        } else if (left >= beamX) {
          clipPct = 0;
        } else {
          clipPct = ((beamX - left) / cardW) * 100;
          touchingBeam = true;
        }

        const pctStr = `${clipPct.toFixed(2)}%`;
        if (normalEl) normalEl.style.setProperty("--clip-left", pctStr);
        if (asciiEl) asciiEl.style.setProperty("--clip-reveal", pctStr);
      }

      s.beamActive = touchingBeam;
      if (beamRef.current) {
        beamRef.current.style.opacity = touchingBeam ? "1" : "0.28";
      }
      if (closestIdx !== s.lastReportedIdx) {
        s.lastReportedIdx = closestIdx;
        setActiveCardIdx(closestIdx);
      }
    };

    updateFrameDomRef.current = () => {
      const s = animState.current;
      while (s.offsetX < -setWidth * 1.45) s.offsetX += setWidth;
      while (s.offsetX > setWidth * 0.15) s.offsetX -= setWidth;
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${s.offsetX.toFixed(2)}px, 0, 0)`;
      }
      applyClipsAndBeam(stageWidth / 2);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (document.visibilityState === "hidden") return;

      const s = animState.current;
      const dt = s.lastTick ? Math.min(34, now - s.lastTick) : 16.6;
      s.lastTick = now;

      const effectivePaused = paused || prefersReduced;

      if (!s.dragging && !effectivePaused) {
        // Gentle inertial recovery back toward cruise speed (-0.56 px/frame normalized)
        const targetVel = -0.54 * (dt / 16.6);
        s.velocity += (targetVel - s.velocity) * 0.05;
        s.offsetX += s.velocity;
      }

      // Wrap seamlessly across middle cycle [-setWidth, 0]
      while (s.offsetX < -setWidth * 1.45) s.offsetX += setWidth;
      while (s.offsetX > setWidth * 0.15) s.offsetX -= setWidth;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${s.offsetX.toFixed(2)}px, 0, 0)`;
      }

      const beamX = stageWidth / 2;
      applyClipsAndBeam(beamX);

      // Draw lightweight 2D beam sparks + ambient drift
      const canvas = sparkCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        const canvasH = cardH + 56;
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const tw = Math.round(stageWidth * dpr);
          const th = Math.round(canvasH * dpr);
          if (canvas.width !== tw || canvas.height !== th) {
            canvas.width = tw;
            canvas.height = th;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, stageWidth, canvasH);

          // Subtle ambient particles
          for (const b of s.bokeh) {
            if (!effectivePaused) b.x += b.vx * (dt / 16.6);
            if (b.x < -8) b.x = stageWidth + 8;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha})`;
            ctx.fill();
          }

          // Emit crisp scanner sparks along the laser line when card is actively passing
          if (s.beamActive && !effectivePaused && s.sparks.length < 48) {
            for (let k = 0; k < 2; k++) {
              if (Math.random() < 0.72) {
                s.sparks.push({
                  x: beamX + (Math.random() - 0.5) * 3,
                  y: 28 + Math.random() * cardH,
                  vx: 0.8 + Math.random() * 2.4,
                  vy: (Math.random() - 0.5) * 0.9,
                  life: 0,
                  maxLife: 18 + Math.random() * 22,
                  size: 1 + Math.random() * 1.8,
                  crimson: Math.random() < 0.48,
                });
              }
            }
          }

          for (let j = s.sparks.length - 1; j >= 0; j--) {
            const sp = s.sparks[j];
            sp.life += dt / 16.6;
            sp.x += sp.vx * (dt / 16.6);
            sp.y += sp.vy * (dt / 16.6);
            if (sp.life >= sp.maxLife) {
              s.sparks.splice(j, 1);
              continue;
            }
            const alpha = (1 - sp.life / sp.maxLife) * 0.85;
            ctx.fillStyle = sp.crimson
              ? `rgba(229, 9, 20, ${alpha})`
              : `rgba(255, 255, 255, ${alpha})`;
            ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
          }
        }
      }

      if (!effectivePaused || s.dragging) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (!rafId && document.visibilityState === "visible") {
        animState.current.lastTick = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Always draw at least 1 settled frame even if paused / reduced motion
    rafId = window.requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", start);

    return () => {
      document.removeEventListener("visibilitychange", start);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [inView, paused, prefersReduced, stageWidth, cardW, cardH, stepSpan, setWidth, streamItems]);

  const activeSpec = EDU_CARDS[activeCardIdx] ?? EDU_CARDS[0];
  const stageH = cardH + 56;

  return (
    <div className="mt-7 space-y-4">
      {/* Dark Scanner Stage matching @rahil1202/scanner-card-stream */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-3xl border border-ink/12 bg-[#121214] shadow-[0_24px_60px_rgba(17,17,17,0.14)]"
      >
        {/* Top subtle status bar + Pause/Resume button */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 text-[11px] font-medium text-white/75">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" aria-hidden="true" />
            <span className="font-mono uppercase tracking-[0.14em]">
              Academic Stream · Scan
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume education card stream" : "Pause education card stream"}
            aria-pressed={paused}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 text-[11px] font-medium text-white/85 transition-colors hover:border-accent hover:bg-accent hover:text-white"
          >
            {paused ? (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                Play
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                Pause
              </>
            )}
          </button>
        </div>

        {/* Interactive Stream Viewport */}
        <div
          className="relative w-full select-none overflow-hidden cursor-grab active:cursor-grabbing"
          style={{ height: `${stageH}px`, touchAction: "pan-y" }}
          onPointerDown={(e) => {
            const s = animState.current;
            s.dragging = true;
            s.dragStartX = e.clientX;
            s.lastPointerX = e.clientX;
            s.dragStartOffset = s.offsetX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const s = animState.current;
            if (!s.dragging) return;
            const dx = e.clientX - s.dragStartX;
            s.velocity = e.clientX - s.lastPointerX;
            s.lastPointerX = e.clientX;
            s.offsetX = s.dragStartOffset + dx;

            // Update visual + beam split immediately while dragging even when paused
            updateFrameDomRef.current?.();
          }}
          onPointerUp={(e) => {
            animState.current.dragging = false;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          }}
          onLostPointerCapture={() => {
            animState.current.dragging = false;
          }}
        >
          {/* Side edge fades */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-10 bg-gradient-to-r from-[#121214] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-30 w-10 bg-gradient-to-l from-[#121214] to-transparent"
          />

          {/* Horizontal Streaming Card Track */}
          <div
            ref={trackRef}
            className="absolute top-[28px] left-0 flex items-center will-change-transform"
            style={{ gap: `${gap}px` }}
          >
            {streamItems.map((item, i) => (
              <div
                key={`${item.id}-${i}`}
                className="relative shrink-0"
                style={{ width: `${cardW}px`, height: `${cardH}px` }}
              >
                {/* Bottom Layer: Scanned ASCII Telemetry Reveal (Left of Laser Beam) */}
                <div
                  ref={(el) => {
                    asciiCardRefs.current[i] = el;
                  }}
                  aria-hidden="true"
                  className="scanner-ascii-layer absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d10] p-3"
                >
                  <pre className="scanner-ascii-flicker font-mono text-[10px] leading-[12.5px] text-[#f59ea5]/75 whitespace-pre m-0">
                    {item.asciiRows.join("\n")}
                  </pre>
                </div>

                {/* Top Layer: Sharp Glossy Education Credential Card (Right of Laser Beam) */}
                <div
                  ref={(el) => {
                    normalCardRefs.current[i] = el;
                  }}
                  className={cn(
                    "scanner-normal-layer group absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5 transition-[filter] duration-300 hover:brightness-110",
                    item.theme === "crimson" &&
                      "border border-white/15 bg-gradient-to-br from-[#232329] via-[#121215] to-[#4c0a10] text-white shadow-[0_18px_40px_rgba(0,0,0,0.45)]",
                    item.theme === "pearl" &&
                      "border border-black/10 bg-gradient-to-br from-[#ffffff] via-[#f5f3ee] to-[#f8d7da] text-ink shadow-[0_18px_40px_rgba(0,0,0,0.3)]",
                    item.theme === "navy" &&
                      "border border-white/15 bg-gradient-to-br from-[#172133] via-[#0e1420] to-[#5f2214] text-white shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]",
                        item.theme === "pearl"
                          ? "border-ink/15 bg-ink/5 text-ink"
                          : "border-white/20 bg-white/10 text-white/90"
                      )}
                    >
                      <GraduationCap className="h-3 w-3 text-accent" aria-hidden="true" />
                      {item.badge}
                    </span>

                    <span
                      className={cn(
                        "font-mono text-[10px] font-semibold",
                        item.theme === "pearl" ? "text-accent" : "text-accent"
                      )}
                    >
                      {item.entry.period}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[clamp(0.95rem,2.4vw,1.15rem)] font-bold tracking-[-0.025em] leading-[1.2]">
                      {item.entry.degree}
                    </h3>
                    <p
                      className={cn(
                        "mt-1.5 text-[11px] leading-snug",
                        item.theme === "pearl" ? "text-ink/70" : "text-white/70"
                      )}
                    >
                      {item.entry.institution}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "flex items-center justify-between border-t pt-2 font-mono text-[10px]",
                      item.theme === "pearl"
                        ? "border-ink/10 text-ink/65"
                        : "border-white/12 text-white/65"
                    )}
                  >
                    <span className="truncate">{item.entry.meta}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 2D Particles & Beam Sparks Canvas */}
          <canvas
            ref={sparkCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Central Glowing Vertical Laser Scanner Line */}
          <div
            ref={beamRef}
            aria-hidden="true"
            className="scanner-laser-pulse pointer-events-none absolute left-1/2 top-2 bottom-2 z-20 w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent via-white to-transparent transition-opacity duration-300"
            style={{
              boxShadow:
                "0 0 10px rgba(229,9,20,0.95), 0 0 22px rgba(229,9,20,0.75), 0 0 38px rgba(139,92,246,0.5)",
            }}
          />
        </div>

        {/* Bottom Interactive Degree Selector Pills (also lets mobile users jump/freeze any record) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to education credential">
            {EDU_CARDS.map((card, idx) => {
              const active = idx === activeCardIdx;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setPaused(true);
                    jumpToCard(idx);
                  }}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-8 items-center rounded-full border px-3 text-[11px] font-medium transition-colors",
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-white/15 bg-white/[0.05] text-white/70 hover:border-white/35 hover:text-white"
                  )}
                >
                  {card.shortLabel}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-white/50">
            Drag to scrub · Tap badge to lock
          </span>
        </div>
      </div>

      {/* Verified Clean Index Rows Directly Below (Always Scannable & Accessible) */}
      <ul className="divide-y divide-hairline rounded-2xl border border-hairline bg-canvas px-4">
        {PROFILE.education.map((edu, idx) => {
          const isCurrent = activeSpec.entry.degree === edu.degree;
          return (
            <li
              key={edu.degree}
              className="flex flex-col justify-between gap-1.5 py-4 sm:flex-row sm:items-baseline"
            >
              <div>
                <h3
                  className={cn(
                    "text-sm font-bold tracking-[-0.015em] transition-colors",
                    isCurrent ? "text-accent" : "text-ink"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPaused(true);
                      jumpToCard(idx);
                    }}
                    className="text-left hover:text-accent"
                  >
                    {edu.degree}
                  </button>
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  {edu.institution} · {edu.meta}
                </p>
              </div>
              <span className="type-index shrink-0 text-[11px] text-accent">
                {edu.period}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
