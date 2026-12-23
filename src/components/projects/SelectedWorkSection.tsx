"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Film,
  Globe,
  Pause,
  Play,
  Workflow,
} from "lucide-react";
import { PROJECTS, type ProjectCategory, type ProjectItem } from "@/data/projects";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ProjectDialog } from "./ProjectDialog";

type FilterValue = "all" | ProjectCategory;

const FILTERS: Array<{ value: FilterValue; label: string; count: number }> = [
  { value: "all", label: "All", count: PROJECTS.length },
  {
    value: "automation",
    label: "Automation",
    count: PROJECTS.filter((p) => p.category === "automation").length,
  },
  {
    value: "web",
    label: "Websites",
    count: PROJECTS.filter((p) => p.category === "web").length,
  },
  {
    value: "video",
    label: "Video",
    count: PROJECTS.filter((p) => p.category === "video").length,
  },
];

function CategoryIcon({ category, className }: { category: ProjectCategory; className?: string }) {
  if (category === "automation") return <Workflow className={className} aria-hidden="true" />;
  if (category === "web") return <Globe className={className} aria-hidden="true" />;
  return <Film className={className} aria-hidden="true" />;
}

/** Generate clean rounded SVG annular sector path centered at (cx, cy) */
function describeWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
): string {
  const s = (startDeg * Math.PI) / 180;
  const e = (endDeg * Math.PI) / 180;
  const x1 = cx + rOuter * Math.cos(s);
  const y1 = cy + rOuter * Math.sin(s);
  const x2 = cx + rOuter * Math.cos(e);
  const y2 = cy + rOuter * Math.sin(e);
  const x3 = cx + rInner * Math.cos(e);
  const y3 = cy + rInner * Math.sin(e);
  const x4 = cx + rInner * Math.cos(s);
  const y4 = cy + rInner * Math.sin(s);
  const large = endDeg - startDeg > 180 ? 1 : 0;

  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    "Z",
  ].join(" ");
}

const ACCENT_CYCLE = ["#E50914", "#D97757", "#2563EB", "#10B981", "#8B5CF6", "#F59E0B", "#0EA5E9"];

/**
 * Interactive AI Flywheel showcase for Selected Work inspired by @limck2888/ai-flywheel:
 *   - Outer radial gauge tick ring illuminating top arc in active accent color
 *   - Smoothly rotating curved annular wedge segments (drag/click/arrow keys + auto-play)
 *   - Center circular hub cross-fading active project title & category
 *   - Paired live 16:9 poster stage with Inspect Project modal trigger
 *   - Zero card numbers (01 / 19 removed per user feedback)
 */
export function SelectedWorkSection() {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();
  const dragStartRef = useRef<number | null>(null);

  const visibleProjects = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  );

  const count = visibleProjects.length;
  const safeIdx = ((activeIdx % count) + count) % count;
  const activeProject = visibleProjects[safeIdx] ?? PROJECTS[0];

  // Show up to 7 crisp wedges centered on active project for legibility
  const wheelCount = Math.min(count, 7);
  const wheelItems = useMemo(() => {
    if (count <= 7) return visibleProjects.map((p, idx) => ({ project: p, realIdx: idx }));
    const items: Array<{ project: ProjectItem; realIdx: number }> = [];
    const half = Math.floor(wheelCount / 2);
    for (let offset = -half; offset <= half; offset++) {
      const idx = (safeIdx + offset + count) % count;
      items.push({ project: visibleProjects[idx], realIdx: idx });
    }
    return items;
  }, [count, safeIdx, visibleProjects, wheelCount]);

  // Rotation angle puts active wedge centered cleanly at 12 o'clock (-90deg)
  const sectorDeg = 360 / wheelItems.length;
  const activeWheelPos = wheelItems.findIndex((item) => item.realIdx === safeIdx);
  const targetRotation = count <= 7 ? -activeWheelPos * sectorDeg : 0;
  const activeAccent = ACCENT_CYCLE[safeIdx % ACCENT_CYCLE.length];

  // Auto-advance every 4.2s when enabled and dialog closed
  useEffect(() => {
    if (!autoPlay || prefersReduced || selectedSlug) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoPlay, prefersReduced, selectedSlug, count]);

  // Sync `?project=<slug>` for browser Back & scroll restoration
  useEffect(() => {
    const readFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get("project");
      setSelectedSlug(slug && PROJECTS.some((p) => p.slug === slug) ? slug : null);
    };
    readFromUrl();
    window.addEventListener("popstate", readFromUrl);
    return () => window.removeEventListener("popstate", readFromUrl);
  }, []);

  const openProject = useCallback((project: ProjectItem) => {
    setSelectedSlug(project.slug);
    const url = new URL(window.location.href);
    url.searchParams.set("project", project.slug);
    window.history.pushState({ projectSlug: project.slug }, "", url.toString());
  }, []);

  const closeProject = useCallback(() => {
    setSelectedSlug((prev) => {
      if (!prev) return null;
      const url = new URL(window.location.href);
      if (url.searchParams.has("project")) {
        url.searchParams.delete("project");
        window.history.replaceState(null, "", url.toString());
      }
      return null;
    });
  }, []);

  const stepModalProject = useCallback((delta: number) => {
    setSelectedSlug((current) => {
      if (!current) return null;
      const idx = PROJECTS.findIndex((p) => p.slug === current);
      if (idx === -1) return null;
      const next = PROJECTS[(idx + delta + PROJECTS.length) % PROJECTS.length];
      const url = new URL(window.location.href);
      url.searchParams.set("project", next.slug);
      window.history.replaceState({ projectSlug: next.slug }, "", url.toString());
      return next.slug;
    });
  }, []);

  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.slug === selectedSlug) ?? null,
    [selectedSlug]
  );

  // Outer gauge tick coordinates (60 radial ticks)
  const ticks = useMemo(() => {
    const list = [];
    const total = 60;
    for (let i = 0; i < total; i++) {
      const deg = -90 + (i * 360) / total;
      const rad = (deg * Math.PI) / 180;
      const x1 = 220 + 188 * Math.cos(rad);
      const y1 = 220 + 188 * Math.sin(rad);
      const x2 = 220 + (i % 5 === 0 ? 206 : 200) * Math.cos(rad);
      const y2 = 220 + (i % 5 === 0 ? 206 : 200) * Math.sin(rad);
      // Top arc illuminated (around 12 o'clock)
      const isLit = i <= 5 || i >= total - 5;
      list.push({ i, x1, y1, x2, y2, isLit });
    }
    return list;
  }, []);

  return (
    <section
      id="selected-work"
      aria-labelledby="selected-work-heading"
      className="relative overflow-hidden border-t border-hairline bg-dark py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Clean header + category filter pills */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2
            id="selected-work-heading"
            className="type-display text-white text-[clamp(2.5rem,1.5rem+3.8vw,5.2rem)]"
          >
            Selected{" "}
            <span className="type-editorial-serif font-normal text-accent">
              Work
            </span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2"
            >
              {FILTERS.map((f) => {
                const active = filter === f.value;
                return (
                  <button
                    key={f.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setFilter(f.value);
                      setActiveIdx(0);
                    }}
                    className={cn(
                      "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors",
                      active
                        ? "border-accent bg-accent text-white"
                        : "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/40 hover:text-white"
                    )}
                  >
                    <span>{f.label}</span>
                    <span className={cn("tabular-nums text-[11px]", active ? "text-white/80" : "text-white/45")}>
                      {f.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Flywheel + Live 16:9 Showcase */}
        <div className="mt-14 grid grid-cols-1 items-center gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* LEFT: Interactive Annular AI Flywheel */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div
              tabIndex={0}
              role="region"
              aria-label="Interactive project flywheel — use left and right arrow keys to rotate"
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setAutoPlay(false);
                  setActiveIdx((i) => (i + 1) % count);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setAutoPlay(false);
                  setActiveIdx((i) => (i - 1 + count) % count);
                }
              }}
              onPointerDown={(e) => {
                dragStartRef.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (dragStartRef.current === null) return;
                const delta = e.clientX - dragStartRef.current;
                dragStartRef.current = null;
                if (Math.abs(delta) > 22) {
                  setAutoPlay(false);
                  setActiveIdx((i) => (delta < 0 ? (i + 1) % count : (i - 1 + count) % count));
                }
              }}
              className="relative aspect-square w-full max-w-[min(440px,92vw)] cursor-grab select-none active:cursor-grabbing focus-visible:outline-accent"
              style={{ containerType: "inline-size", touchAction: "pan-y" }}
            >
              <svg viewBox="0 0 440 440" className="h-full w-full">
                {/* Outer Gauge Tick Ring */}
                <g aria-hidden="true">
                  {ticks.map((t) => (
                    <line
                      key={t.i}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={t.isLit ? activeAccent : "rgba(255,255,255,0.16)"}
                      strokeWidth={t.isLit ? "2.2" : "1.2"}
                      strokeLinecap="round"
                      style={{ transition: "stroke 0.45s ease" }}
                    />
                  ))}
                </g>

                {/* Rotating Annular Wedge Sectors */}
                <g
                  style={{
                    transform: `rotate(${targetRotation}deg)`,
                    transformOrigin: "220px 220px",
                    transition: prefersReduced
                      ? "none"
                      : "transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  {wheelItems.map((item, pos) => {
                    const isSelected = item.realIdx === safeIdx;
                    const gapDeg = 3.2;
                    // For windowed (>7) mode, keep selected centered at index 3 (-90deg)
                    const baseCenter =
                      count <= 7
                        ? -90 + pos * sectorDeg
                        : -90 + (pos - Math.floor(wheelItems.length / 2)) * sectorDeg;
                    const startDeg = baseCenter - sectorDeg / 2 + gapDeg;
                    const endDeg = baseCenter + sectorDeg / 2 - gapDeg;
                    const d = describeWedge(220, 220, 108, 174, startDeg, endDeg);
                    const iconRad = (baseCenter * Math.PI) / 180;
                    const ix = 220 + 141 * Math.cos(iconRad);
                    const iy = 220 + 141 * Math.sin(iconRad);
                    const itemAccent = ACCENT_CYCLE[item.realIdx % ACCENT_CYCLE.length];

                    return (
                      <g
                        key={`${item.project.slug}-${pos}`}
                        onClick={() => {
                          setAutoPlay(false);
                          setActiveIdx(item.realIdx);
                        }}
                        className="cursor-pointer"
                      >
                        <path
                          d={d}
                          fill={
                            isSelected
                              ? `${itemAccent}26`
                              : "rgba(255, 255, 255, 0.045)"
                          }
                          stroke={
                            isSelected ? itemAccent : "rgba(255, 255, 255, 0.1)"
                          }
                          strokeWidth={isSelected ? "1.8" : "1"}
                          style={{
                            transition: "fill 0.35s ease, stroke 0.35s ease",
                          }}
                        />
                        <foreignObject
                          x={ix - 14}
                          y={iy - 14}
                          width="28"
                          height="28"
                          style={{
                            transform: `rotate(${-targetRotation}deg)`,
                            transformOrigin: `${ix}px ${iy}px`,
                            pointerEvents: "none",
                          }}
                        >
                          <div className="flex h-full w-full items-center justify-center">
                            <CategoryIcon
                              category={item.project.category}
                              className={cn(
                                "h-5 w-5 transition-colors duration-300",
                                isSelected ? "text-white" : "text-white/55"
                              )}
                            />
                          </div>
                        </foreignObject>
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Center circular hub showing active project title & category — fluid container sizing */}
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full px-3 text-center"
                style={{ width: "39cqi", height: "39cqi" }}
              >
                <p
                  className="font-bold tracking-[-0.03em] leading-[1.14] text-white line-clamp-2"
                  style={{
                    fontSize: "clamp(0.78rem, 4.1cqi, 1.15rem)",
                    transition: "opacity 0.3s ease",
                  }}
                >
                  {activeProject.shortTitle}
                </p>
                <p
                  className="mt-1.5 font-medium text-white/55 line-clamp-1"
                  style={{ fontSize: "clamp(9.5px, 2.5cqi, 11.5px)" }}
                >
                  {activeProject.categoryLabel.split(" ")[0]}
                </p>
              </div>
            </div>

            {/* Flywheel transport controls */}
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveIdx((i) => (i - 1 + count) % count);
                }}
                aria-label="Previous project"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-accent hover:bg-accent"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? "Pause flywheel auto-rotation" : "Resume flywheel auto-rotation"}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-white/85 transition-colors hover:border-white/40 hover:text-white"
              >
                {autoPlay ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Auto
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Paused
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveIdx((i) => (i + 1) % count);
                }}
                aria-label="Next project"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-accent hover:bg-accent"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RIGHT: Live 16:9 Project Stage (swipeable on mobile touchscreens) */}
          <div className="lg:col-span-7">
            <article
              onPointerDown={(e) => {
                dragStartRef.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (dragStartRef.current === null) return;
                const delta = e.clientX - dragStartRef.current;
                dragStartRef.current = null;
                if (Math.abs(delta) > 40) {
                  setAutoPlay(false);
                  setActiveIdx((i) => (delta < 0 ? (i + 1) % count : (i - 1 + count) % count));
                }
              }}
              className="rounded-3xl border border-white/12 bg-white/[0.03] p-4 sm:p-7"
              style={{ touchAction: "pan-y" }}
            >
              <button
                type="button"
                onClick={() => openProject(activeProject)}
                aria-label={`Inspect project details for ${activeProject.title}`}
                className="group block w-full overflow-hidden rounded-2xl text-left"
              >
                <div
                  className={cn(
                    "relative aspect-video w-full overflow-hidden rounded-2xl bg-black/30",
                    activeProject.lightPoster && "border border-white/20"
                  )}
                >
                  <img
                    key={activeProject.slug}
                    src={activeProject.thumbnail}
                    alt={activeProject.alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </button>

              <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-white/55">
                    {activeProject.statusLabel}
                  </p>
                  <h3 className="type-display mt-2 text-white text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] leading-[1.08]">
                    {activeProject.title}
                  </h3>
                  <p className="mt-3 max-w-[54ch] text-sm leading-[1.65] text-white/70">
                    {activeProject.summary}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openProject(activeProject)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-white hover:text-ink"
                  >
                    Inspect
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/25 px-5 text-xs font-medium uppercase tracking-[0.11em] text-white transition-colors hover:border-white"
                    >
                      Live Site
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>

      <ProjectDialog
        project={selectedProject}
        totalProjects={PROJECTS.length}
        onClose={closeProject}
        onPrev={() => stepModalProject(-1)}
        onNext={() => stepModalProject(1)}
      />
    </section>
  );
}
