"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface BookSpec {
  id: string;
  issuer: string;
  title: string;
  color: string;
  thickness: number;
}

const BOOK_PALETTE: Array<{ color: string; thickness: number }> = [
  { color: "#9E1B22", thickness: 44 }, // Crimson
  { color: "#D9A93F", thickness: 38 }, // Ochre gold
  { color: "#243447", thickness: 36 }, // Slate navy
  { color: "#E6DCC8", thickness: 48 }, // Warm parchment
  { color: "#262628", thickness: 36 }, // Charcoal
  { color: "#4D5E46", thickness: 40 }, // Sage olive
];

const BOOK_HEIGHT = 300;
const COVER_WIDTH = 204;
const HALF_DEPTH = COVER_WIDTH / 2;
const CLOSED_GAP = 3;
const OPEN_GAP = 16;

function contrastInk(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.52 ? "#1C1917" : "#FAFAF9";
}

function playSlideSound(ctxRef: React.MutableRefObject<AudioContext | null>, opening: boolean) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") void ctx.resume();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(opening ? 175 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 250 : 140, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } catch {
    // Audio playback is optional enhancement only
  }
}

/**
 * Tactile 3D Bookshelf for verified certifications inspired by @starc007/beui-bookshelf:
 *   - Spine-first presentation with vertical typography & cylindrical spine highlights
 *   - Clicking/tapping a spine pulls it forward along +Z, parts neighboring books cleanly,
 *     and turns it 90deg in 3D space to reveal the full cover
 *   - Resizes proportionally via ResizeObserver across mobile (320px+), tablet, and desktop
 *   - Supports tap/click, horizontal swipe, keyboard arrows / Escape, and optional tactile sound
 */
export function CertificationsBookshelf() {
  const books: BookSpec[] = useMemo(
    () =>
      PROFILE.certifications.map((cert, i) => ({
        id: `${cert.issuer}-${cert.title}`,
        issuer: cert.issuer,
        title: cert.title,
        color: BOOK_PALETTE[i % BOOK_PALETTE.length].color,
        thickness: BOOK_PALETTE[i % BOOK_PALETTE.length].thickness,
      })),
    []
  );

  const [selectedIdx, setSelectedIdx] = useState<number | null>(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [stageWidth, setStageWidth] = useState(480);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const update = () => {
      setStageWidth(el.clientWidth || 480);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const positions = useMemo(() => {
    const widths = books.map((b, i) => (selectedIdx === i ? COVER_WIDTH : b.thickness));
    let totalWidth = 0;
    for (let i = 0; i < books.length; i++) {
      totalWidth += widths[i];
      if (i < books.length - 1) {
        const isGapAroundOpen = selectedIdx === i || selectedIdx === i + 1;
        totalWidth += isGapAroundOpen ? OPEN_GAP : CLOSED_GAP;
      }
    }

    const xs: number[] = [];
    let cursor = -totalWidth / 2;
    for (let i = 0; i < books.length; i++) {
      xs.push(cursor);
      const isGapAroundOpen = selectedIdx === i || selectedIdx === i + 1;
      cursor += widths[i] + (i < books.length - 1 ? (isGapAroundOpen ? OPEN_GAP : CLOSED_GAP) : 0);
    }
    return { xs, totalWidth };
  }, [books, selectedIdx]);

  const maxSpan = Math.max(positions.totalWidth + 24, 460);
  const scale = Math.max(0.48, Math.min(1, (stageWidth - 8) / maxSpan));
  const scaledHeight = Math.round(BOOK_HEIGHT * scale + 34);

  const toggleBook = useCallback(
    (idx: number) => {
      setSelectedIdx((prev) => {
        const next = prev === idx ? null : idx;
        if (soundEnabled) playSlideSound(audioCtxRef, next !== null);
        return next;
      });
    },
    [soundEnabled]
  );

  const stepBook = useCallback(
    (delta: number) => {
      setSelectedIdx((prev) => {
        const next =
          prev === null
            ? delta > 0
              ? 0
              : books.length - 1
            : (prev + delta + books.length) % books.length;
        if (soundEnabled) playSlideSound(audioCtxRef, true);
        return next;
      });
    },
    [books.length, soundEnabled]
  );

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      role="region"
      aria-label="Certifications bookshelf — tap or click any book spine to pull it out, or use left and right arrows"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          stepBook(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepBook(-1);
        } else if (e.key === "Escape") {
          setSelectedIdx(null);
        }
      }}
      onPointerDown={(e) => {
        swipeStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!swipeStartRef.current) return;
        const dx = e.clientX - swipeStartRef.current.x;
        const dy = e.clientY - swipeStartRef.current.y;
        swipeStartRef.current = null;
        if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          stepBook(dx < 0 ? 1 : -1);
        }
      }}
      className="mt-7 w-full select-none outline-none"
      style={{ touchAction: "pan-y" }}
    >
      {/* Fluidly scaled 3D bookshelf stage */}
      <div
        className="relative flex w-full items-center justify-center overflow-visible"
        style={{ height: `${scaledHeight}px` }}
      >
        <div
          className="relative"
          style={{
            width: 0,
            height: `${BOOK_HEIGHT}px`,
            perspective: "1600px",
            perspectiveOrigin: "0px 50%",
            transform: `scale(${scale})`,
            transformOrigin: "center center",
          }}
        >
          <ul
            aria-label="Certifications bookshelf"
            className="relative m-0 h-full list-none p-0 [transform-style:preserve-3d]"
          >
            {books.map((book, idx) => {
              const isSelected = selectedIdx === idx;
              const isHovered = hoveredIdx === idx && !isSelected;
              const ink = contrastInk(book.color);
              const t = book.thickness;
              const x = positions.xs[idx];
              const offsetDiff = HALF_DEPTH - t / 2;

              return (
                <li
                  key={book.id}
                  className="absolute top-0 left-0 [transform-style:preserve-3d]"
                  style={{
                    zIndex: isSelected ? 4 : isHovered ? 2 : 1,
                    transform: `translateX(${x}px)`,
                    transition: prefersReduced
                      ? "none"
                      : "transform 0.58s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  {/* Pull-out / hover-tilt layer + soft radial ground shadow */}
                  <span
                    className="relative block [transform-style:preserve-3d]"
                    style={{
                      transformOrigin: "50% 100% 0px",
                      transform: prefersReduced
                        ? "none"
                        : isSelected
                        ? "translateZ(42px)"
                        : isHovered
                        ? "translateY(-4px) translateZ(6px) rotateX(-2.5deg)"
                        : "none",
                      transition: prefersReduced
                        ? "opacity 0.25s ease"
                        : "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {/* Soft radial shadow beneath pulled-out open book */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0"
                      style={{
                        top: `${BOOK_HEIGHT - 12}px`,
                        width: `${COVER_WIDTH}px`,
                        height: "28px",
                        transform: "translateZ(-2px)",
                        opacity: isSelected ? 1 : 0,
                        background:
                          "radial-gradient(closest-side, rgba(0,0,0,0.36), rgba(0,0,0,0))",
                        transition: "opacity 0.45s ease",
                      }}
                    />

                    {/* 90deg 3D turn pivot layer */}
                    <span
                      className="relative block [transform-style:preserve-3d]"
                      style={{
                        transformOrigin: `${t / 2}px 50% -${HALF_DEPTH}px`,
                        transform: prefersReduced
                          ? "none"
                          : isSelected
                          ? `translateX(${offsetDiff}px) translateZ(${offsetDiff}px) rotateY(-90deg)`
                          : "none",
                        transition: prefersReduced
                          ? "none"
                          : "transform 0.58s cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    >
                      {/* Spine Face */}
                      <span
                        aria-hidden={isSelected}
                        className="relative flex flex-col items-center justify-between overflow-hidden rounded-[2px] py-3.5"
                        style={{
                          width: `${t}px`,
                          height: `${BOOK_HEIGHT}px`,
                          backgroundColor: book.color,
                          color: ink,
                          backfaceVisibility: "hidden",
                          opacity: prefersReduced && isSelected ? 0 : 1,
                          transition: prefersReduced ? "opacity 0.25s ease" : undefined,
                        }}
                      >
                        {/* Cylindrical spine lighting gradient */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(90deg, rgba(0,0,0,0.28), rgba(255,255,255,0.14) 28%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.22))",
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-2.5 h-px bg-current opacity-30"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-2.5 h-px bg-current opacity-30"
                        />

                        <span
                          className="relative z-10 max-h-[30%] overflow-hidden text-[10px] font-medium uppercase tracking-[0.14em] opacity-75"
                          style={{ writingMode: "vertical-rl" }}
                        >
                          {book.issuer}
                        </span>
                        <span
                          className="type-editorial-serif relative z-10 mt-3 flex-1 overflow-hidden text-[14px] not-italic leading-none"
                          style={{ writingMode: "vertical-rl" }}
                        >
                          {book.title}
                        </span>

                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-300"
                          style={{ opacity: isSelected ? 0.45 : 0 }}
                        />
                      </span>

                      {/* Front Cover Face */}
                      <span
                        aria-hidden={!isSelected}
                        className="absolute top-0 left-0 flex flex-col justify-between overflow-hidden rounded-r-[3px] rounded-l-[2px] p-5 text-left"
                        style={{
                          width: `${COVER_WIDTH}px`,
                          height: `${BOOK_HEIGHT}px`,
                          backgroundColor: book.color,
                          color: ink,
                          backfaceVisibility: "hidden",
                          transformOrigin: "0px 50%",
                          transform: prefersReduced
                            ? "none"
                            : `translateX(${t}px) rotateY(90deg)`,
                          opacity: prefersReduced ? (isSelected ? 1 : 0) : 1,
                          pointerEvents: isSelected ? "auto" : "none",
                          transition: prefersReduced ? "opacity 0.25s ease" : undefined,
                        }}
                      >
                        {/* Spine crease shadow */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(90deg, rgba(0,0,0,0.34), rgba(255,255,255,0.1) 3%, rgba(0,0,0,0.12) 5%, rgba(0,0,0,0) 9%)",
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-4 top-3 h-px bg-current opacity-20"
                        />

                        <div
                          className="relative z-10 mt-2 transition-opacity duration-200"
                          style={{ opacity: isSelected ? 1 : 0 }}
                        >
                          <h3
                            className="text-[21px] font-normal leading-[1.18] tracking-[-0.015em]"
                            style={{ fontFamily: "var(--font-serif)" }}
                          >
                            {book.title}
                          </h3>
                        </div>

                        <div
                          className="relative z-10 flex items-center justify-between border-t border-current/20 pt-3 transition-opacity duration-200"
                          style={{ opacity: isSelected ? 1 : 0 }}
                        >
                          <span className="text-[10px] font-semibold uppercase tracking-[0.15em] opacity-80">
                            {book.issuer}
                          </span>
                          <span
                            className="h-2 w-2 rounded-full bg-accent"
                            aria-hidden="true"
                          />
                        </div>

                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-300"
                          style={{ opacity: isSelected ? 0 : 0.5 }}
                        />
                      </span>
                    </span>

                    {/* Interactive accessible button hit box matching visible face */}
                    <button
                      type="button"
                      onClick={() => toggleBook(idx)}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                      aria-label={`${book.title} by ${book.issuer}`}
                      aria-pressed={isSelected}
                      className="absolute top-0 left-0 cursor-pointer bg-transparent"
                      style={{
                        width: `${isSelected ? COVER_WIDTH : Math.max(t, 36)}px`,
                        height: `${BOOK_HEIGHT}px`,
                      }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Subtle footer instructions + optional tactile audio toggle */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <p>Tap or click a book to pull it out · Swipe or use arrows</p>
        <button
          type="button"
          role="switch"
          aria-checked={soundEnabled}
          onClick={() => {
            setSoundEnabled((prev) => {
              const next = !prev;
              if (next) playSlideSound(audioCtxRef, true);
              return next;
            });
          }}
          className={cn(
            "inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
            soundEnabled
              ? "border-accent bg-accent text-white"
              : "border-hairline bg-surface text-ink hover:border-ink/40"
          )}
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Sound {soundEnabled ? "On" : "Off"}</span>
        </button>
      </div>
    </div>
  );
}
