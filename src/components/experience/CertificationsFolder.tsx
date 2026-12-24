"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Terminal } from "lucide-react";
import { siAnthropic, siGoogle, siHuggingface, siN8n, siUdemy } from "simple-icons";
import { PROFILE } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface CertCardSpec {
  id: string;
  issuer: string;
  shortTag: string;
  title: string;
  gradient: string;
  glyphColor: string;
  kind: "anthropic" | "huggingface" | "google" | "n8n" | "prompt" | "udemy";
  svgPath?: string;
}

const CERT_SPECS: CertCardSpec[] = [
  {
    id: "anthropic",
    issuer: PROFILE.certifications[0].issuer,
    shortTag: "Anthropic",
    title: PROFILE.certifications[0].title,
    gradient: "linear-gradient(135deg, #2c2c30 0%, #141416 100%)",
    glyphColor: "#D97757",
    kind: "anthropic",
    svgPath: siAnthropic.path,
  },
  {
    id: "huggingface",
    issuer: PROFILE.certifications[1].issuer,
    shortTag: "Hugging Face",
    title: PROFILE.certifications[1].title,
    gradient: "linear-gradient(135deg, #FFE047 0%, #F59E0B 100%)",
    glyphColor: "#141416",
    kind: "huggingface",
    svgPath: siHuggingface.path,
  },
  {
    id: "google",
    issuer: PROFILE.certifications[2].issuer,
    shortTag: "Google",
    title: PROFILE.certifications[2].title,
    gradient: "linear-gradient(135deg, #4285F4 0%, #1D4ED8 100%)",
    glyphColor: "#FFFFFF",
    kind: "google",
    svgPath: siGoogle.path,
  },
  {
    id: "autolinium",
    issuer: PROFILE.certifications[3].issuer,
    shortTag: "Autolinium",
    title: PROFILE.certifications[3].title,
    gradient: "linear-gradient(135deg, #FF3B30 0%, #B80610 100%)",
    glyphColor: "#FFFFFF",
    kind: "n8n",
    svgPath: siN8n.path,
  },
  {
    id: "simplilearn",
    issuer: PROFILE.certifications[4].issuer,
    shortTag: "Simplilearn",
    title: PROFILE.certifications[4].title,
    gradient: "linear-gradient(135deg, #6366F1 0%, #1E1B4B 100%)",
    glyphColor: "#E0E7FF",
    kind: "prompt",
  },
  {
    id: "udemy",
    issuer: PROFILE.certifications[5].issuer,
    shortTag: "Udemy",
    title: PROFILE.certifications[5].title,
    gradient: "linear-gradient(135deg, #A855F7 0%, #6B21A8 100%)",
    glyphColor: "#FFFFFF",
    kind: "udemy",
    svgPath: siUdemy.path,
  },
];

// Exact 420x286 folder paths from @romanvasnev/icon-folder
const FOLDER_BACK_PATH =
  "M 0 48 A 24 24 0 0 1 24 24 L 206 24 C 231.3 24 226.7 0 252 0 L 396 0 A 24 24 0 0 1 420 24 L 420 248 A 24 24 0 0 1 396 272 L 24 272 A 24 24 0 0 1 0 248 Z";

const FOLDER_FRONT_PATH =
  "M 0 24 A 24 24 0 0 1 24 0 L 176 0 C 201.3 0 196.7 24 222 24 L 396 24 A 24 24 0 0 1 420 48 L 420 156 A 24 24 0 0 1 396 180 L 24 180 A 24 24 0 0 1 0 156 Z";

function CertGlyph({
  spec,
  className,
}: {
  spec: CertCardSpec;
  className?: string;
}) {
  if (spec.svgPath) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={spec.glyphColor}
        className={className}
      >
        <path d={spec.svgPath} />
      </svg>
    );
  }
  return (
    <Terminal
      aria-hidden="true"
      className={className}
      style={{ color: spec.glyphColor }}
      strokeWidth={2.2}
    />
  );
}

/**
 * Interactive Frosted Icon Folder for Verified Certifications
 * inspired by @romanvasnev/components/icon-folder:
 *   - Dark dot-matrix showcase (`#121212`) matching vasnev.art backdrop texture
 *   - Layered folder back plate with top-right raised tab (`FOLDER_BACK_PATH`)
 *   - 6 fanned squircle brand credential tiles with hover/tap individual lift & upright reveal
 *   - Stepped translucent frosted-glass front pocket (`backdrop-blur-[18px]`) with top specular rim,
 *     title `"Certifications"`, highlightable issuer tag pills, and bottom-right mini badge pill
 *   - Proportional ResizeObserver scaling down to 320px viewports with zero clipping
 */
export function CertificationsFolder() {
  const uid = useId().replace(/:/g, "");
  const prefersReduced = useReducedMotion();

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(460);

  const [folderHovered, setFolderHovered] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => setStageWidth(el.clientWidth || 460);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isExpanded = pinnedOpen || folderHovered || activeIdx !== null;
  const highlightedIdx = activeIdx ?? selectedIdx;
  const activeCert = CERT_SPECS[highlightedIdx] ?? CERT_SPECS[0];

  // Clean proportional scale so fixed-path SVG clip never clips on mobile (<420px)
  const scale = Math.max(0.58, Math.min(1, stageWidth / 440));
  const scaledHeight = Math.round(312 * scale);

  const toggleFolder = useCallback(() => {
    setPinnedOpen((p) => !p);
  }, []);

  const selectCert = useCallback((idx: number) => {
    setPinnedOpen(true);
    setSelectedIdx(idx);
    setActiveIdx(idx);
  }, []);

  const stepCert = useCallback((delta: number) => {
    setPinnedOpen(true);
    setSelectedIdx((prev) => {
      const next = (prev + delta + CERT_SPECS.length) % CERT_SPECS.length;
      setActiveIdx(next);
      return next;
    });
  }, []);

  return (
    <div
      className="mt-7 overflow-hidden rounded-3xl border border-ink/12 p-5 text-white shadow-[0_24px_60px_rgba(17,17,17,0.14)] sm:p-7"
      style={{
        backgroundColor: "#121212",
        backgroundImage:
          "radial-gradient(circle, rgba(255,255,255,0.045) 0 1px, transparent 1.4px)",
        backgroundSize: "20px 13px",
        backgroundPosition: "-6px -1px",
      }}
    >
      {/* Interactive scaled IconFolder stage */}
      <div
        ref={stageWrapRef}
        className="flex w-full flex-col items-center justify-center pt-5 pb-2"
      >
        <div
          className="flex items-center justify-center"
          style={{ width: "100%", height: `${scaledHeight}px` }}
        >
          <div
            role="button"
            tabIndex={0}
            aria-expanded={pinnedOpen}
            aria-label={`Certifications folder — ${activeCert.title} by ${activeCert.issuer}. Click or tap a badge to inspect, or press Enter to toggle folder.`}
            onClick={toggleFolder}
            onMouseEnter={() => setFolderHovered(true)}
            onMouseLeave={() => {
              setFolderHovered(false);
              setActiveIdx(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleFolder();
              } else if (e.key === "ArrowRight") {
                e.preventDefault();
                stepCert(1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                stepCert(-1);
              } else if (e.key === "Escape") {
                setPinnedOpen(false);
                setActiveIdx(null);
              }
            }}
            className="relative isolate h-[286px] w-[420px] shrink-0 cursor-pointer select-none outline-none focus-visible:outline-accent"
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "center center",
            }}
          >
            {/* Layer 1: Ambient subtle radial glow behind folder */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[8%] right-[8%] top-10 -z-10 h-[200px] rounded-full opacity-85 blur-[18px]"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(255, 255, 255, 0.12), transparent)",
              }}
            />

            {/* Layer 2: Folder Back Plate + Top-Right Tab */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 top-[14px]"
              style={{
                background:
                  "linear-gradient(rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.01) 60%)",
                clipPath: `path("${FOLDER_BACK_PATH}")`,
              }}
            >
              <svg
                viewBox="0 0 420 272"
                className="h-full w-full"
                aria-hidden="true"
              >
                <path
                  d={FOLDER_BACK_PATH}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Layer 3: 6 Fanned Squircle Certification Icon Cards */}
            <div className="pointer-events-none absolute inset-0">
              {CERT_SPECS.map((spec, idx) => {
                // Normalized spread offset around center (-2.5 .. +2.5 across 6 cards)
                const rel = idx - (CERT_SPECS.length - 1) / 2;
                const spreadX = isExpanded ? rel * 56 : rel * 47;
                const arcY = isExpanded ? rel * rel * 3.8 - 6 : rel * rel * 3.6 + 6;
                const rot = isExpanded ? rel * 7.4 : rel * 5.6;

                const isFocused = activeIdx === idx;
                const hasOtherFocus = activeIdx !== null && activeIdx !== idx;

                return (
                  <div
                    key={spec.id}
                    className="pointer-events-none absolute left-1/2 top-[34px] -ml-[41px]"
                    style={{
                      zIndex: isFocused ? 20 : 4 + idx,
                      transform: `translate3d(${spreadX}px, ${arcY}px, 0) rotate(${rot}deg)`,
                      transition: prefersReduced
                        ? "none"
                        : `transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) ${
                            isExpanded ? idx * 0.035 : 0
                          }s`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectCert(idx);
                      }}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onMouseLeave={() => setActiveIdx(null)}
                      onFocus={() => setActiveIdx(idx)}
                      aria-label={`${spec.title} — ${spec.issuer}`}
                      aria-pressed={highlightedIdx === idx}
                      className="pointer-events-auto relative flex h-[82px] w-[82px] items-center justify-center rounded-[21px] focus-visible:outline-accent"
                      style={{
                        background: spec.gradient,
                        backfaceVisibility: "hidden",
                        boxShadow:
                          "rgba(0, 0, 0, 0.55) 0px 18px 40px, rgba(255, 255, 255, 0.16) 0px 0px 0px 1px",
                        transform: prefersReduced
                          ? isFocused
                            ? "scale(1.06)"
                            : "none"
                          : isFocused
                          ? `translateY(-28px) rotate(${-rot}deg) scale(1.14)`
                          : hasOtherFocus
                          ? "scale(0.95)"
                          : "scale(1)",
                        filter: hasOtherFocus
                          ? "saturate(0.75) brightness(0.84)"
                          : "none",
                        transition: prefersReduced
                          ? "none"
                          : "transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.3s ease",
                      }}
                    >
                      {/* Floating glass tooltip when active */}
                      {isFocused && (
                        <span
                          role="status"
                          className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-medium leading-4 text-white shadow-lg backdrop-blur-[8px]"
                          style={{ background: "rgba(0, 0, 0, 0.68)" }}
                        >
                          {spec.shortTag}
                        </span>
                      )}

                      <CertGlyph spec={spec} className="h-9 w-9" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Layer 4: Stepped Translucent Frosted Glass Front Pocket */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[180px] overflow-hidden backdrop-blur-[18px] backdrop-saturate-150"
              style={{
                zIndex: 15,
                background:
                  "linear-gradient(160deg, rgba(255, 255, 255, 0.095), rgba(255, 255, 255, 0.016) 55%), rgba(12, 12, 14, 0.78)",
                clipPath: `path("${FOLDER_FRONT_PATH}")`,
                transform: prefersReduced
                  ? "none"
                  : isExpanded
                  ? "translateY(6px)"
                  : "translateY(0px)",
                transition: prefersReduced
                  ? "none"
                  : "transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)",
              }}
            >
              {/* Top-edge specular highlight rim */}
              <svg
                viewBox="0 0 420 180"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id={`folder-rim-${uid}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0" stopColor="rgba(255, 255, 255, 0.38)" />
                    <stop offset="0.35" stopColor="rgba(255, 255, 255, 0.1)" />
                    <stop offset="1" stopColor="rgba(255, 255, 255, 0)" />
                  </linearGradient>
                </defs>
                <path
                  d={FOLDER_FRONT_PATH}
                  fill="none"
                  stroke={`url(#folder-rim-${uid})`}
                  strokeWidth="2"
                />
              </svg>

              {/* Pocket Title & Interactive Highlightable Tags */}
              <div className="relative z-10 flex h-full flex-col justify-between px-[18px] pt-[30px] pb-3.5">
                <div>
                  <h3 className="text-[19px] font-medium tracking-[-0.03em] leading-[24px] text-white">
                    Certifications
                  </h3>

                  <div className="pointer-events-auto mt-3 flex flex-wrap gap-1.5 pr-4">
                    {CERT_SPECS.map((spec, idx) => {
                      const isTagActive = highlightedIdx === idx;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectCert(idx);
                          }}
                          onMouseEnter={() => setActiveIdx(idx)}
                          onMouseLeave={() => setActiveIdx(null)}
                          className={cn(
                            "inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-medium leading-none backdrop-blur-[7px] transition-colors duration-200",
                            isTagActive
                              ? "border-white/45 bg-white/12 text-white"
                              : "border-[#2a2a2d] bg-[#242426]/70 text-[#9f9f9f] hover:border-white/30 hover:text-white/90"
                          )}
                        >
                          {spec.shortTag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom-Right Signature Mini Badge Pill */}
                <div className="flex justify-end">
                  <div
                    aria-hidden="true"
                    className="inline-flex h-[30px] items-center gap-1 rounded-full border border-white/10 px-1.5"
                    style={{ background: "rgba(0, 0, 0, 0.55)" }}
                  >
                    {CERT_SPECS.map((spec) => (
                      <span
                        key={spec.id}
                        className="flex h-[19px] w-[19px] items-center justify-center rounded-[6px]"
                        style={{ background: spec.gradient }}
                      >
                        <CertGlyph spec={spec} className="h-2.5 w-2.5" />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live verified credential detail readout (essential for touchscreens) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-xs">
        <div className="min-w-0">
          <span className="font-semibold uppercase tracking-[0.12em] text-accent">
            {activeCert.issuer}
          </span>
          <span className="mx-2 text-white/30" aria-hidden="true">
            ·
          </span>
          <span className="font-medium text-white">{activeCert.title}</span>
        </div>
        <span className="text-[11px] text-white/45">
          Tap a badge to inspect · Folder {pinnedOpen ? "Open" : "Closed"}
        </span>
      </div>
    </div>
  );
}
