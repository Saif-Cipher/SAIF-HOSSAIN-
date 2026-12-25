"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Film,
  Globe,
  Layers,
  Workflow,
} from "lucide-react";
import { PROJECTS, type ProjectCategory, type ProjectItem } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const ProjectDialog = dynamic(
  () => import("./ProjectDialog").then((m) => m.ProjectDialog),
  { ssr: false }
);

type FilterValue = "all" | ProjectCategory;

interface FilterSpec {
  value: FilterValue;
  label: string;
  shortLabel: string;
  count: number;
  accent: string;
}

const FILTERS: FilterSpec[] = [
  { value: "all", label: "All", shortLabel: "All", count: PROJECTS.length, accent: "#E50914" },
  {
    value: "automation",
    label: "Automation",
    shortLabel: "Auto",
    count: PROJECTS.filter((p) => p.category === "automation").length,
    accent: "#D97757",
  },
  {
    value: "web",
    label: "Websites",
    shortLabel: "Web",
    count: PROJECTS.filter((p) => p.category === "web").length,
    accent: "#2563EB",
  },
  {
    value: "video",
    label: "Video",
    shortLabel: "Video",
    count: PROJECTS.filter((p) => p.category === "video").length,
    accent: "#10B981",
  },
];

function FilterIcon({ value, className }: { value: FilterValue; className?: string }) {
  if (value === "all") return <Layers className={className} aria-hidden="true" />;
  if (value === "automation") return <Workflow className={className} aria-hidden="true" />;
  if (value === "web") return <Globe className={className} aria-hidden="true" />;
  return <Film className={className} aria-hidden="true" />;
}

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

/**
 * Alternating editorial card skins matching the stacked deck:
 * Dark obsidian -> Vibrant Red -> Warm Cream -> Pure White
 */
const CARD_SKINS = [
  {
    wrapper: "bg-dark text-white border border-white/10",
    muted: "text-white/65",
    index: "text-accent",
    btn: "bg-white text-ink hover:bg-accent hover:text-white",
    ghostBtn: "border-white/25 text-white hover:border-white",
    divider: "border-white/12",
  },
  {
    wrapper: "bg-accent text-white",
    muted: "text-white/80",
    index: "text-white/90",
    btn: "bg-ink text-white hover:bg-white hover:text-ink",
    ghostBtn: "border-white/35 text-white hover:border-white",
    divider: "border-white/20",
  },
  {
    wrapper: "bg-surface text-ink border border-hairline",
    muted: "text-muted",
    index: "text-accent",
    btn: "bg-ink text-white hover:bg-accent",
    ghostBtn: "border-ink/20 text-ink hover:border-ink",
    divider: "border-ink/10",
  },
  {
    wrapper: "bg-canvas text-ink border border-ink/12 shadow-[0_-18px_50px_rgba(17,17,17,0.06)]",
    muted: "text-muted",
    index: "text-accent",
    btn: "bg-ink text-white hover:bg-accent",
    ghostBtn: "border-ink/20 text-ink hover:border-ink",
    divider: "border-hairline",
  },
] as const;

/**
 * Compact Circle Dialer category navigation inspired by @limck2888/ai-flywheel:
 *   - 4 annular quadrant wedges for All (19), Automation (7), Websites (4), Video (8)
 *   - Active quadrant smoothly locks to 12 o'clock with illuminated top gauge ticks
 *   - Supports tap/click on any wedge, horizontal drag/swipe, arrow buttons, and keyboard arrows
 *   - Paired below with the original asymmetric sticky editorial deck
 */
function CategoryCircleDialer({
  filter,
  onSelect,
}: {
  filter: FilterValue;
  onSelect: (value: FilterValue) => void;
}) {
  const prefersReduced = useReducedMotion();
  const dragStartRef = useRef<number | null>(null);

  const activeIdx = Math.max(
    0,
    FILTERS.findIndex((f) => f.value === filter)
  );
  const activeFilter = FILTERS[activeIdx];
  const sectorDeg = 360 / FILTERS.length; // 90 deg each
  const targetRotation = -activeIdx * sectorDeg;

  const ticks = useMemo(() => {
    const list = [];
    const total = 48;
    for (let i = 0; i < total; i++) {
      const deg = -90 + (i * 360) / total;
      const rad = (deg * Math.PI) / 180;
      const x1 = 140 + 120 * Math.cos(rad);
      const y1 = 140 + 120 * Math.sin(rad);
      const x2 = 140 + (i % 4 === 0 ? 131 : 127) * Math.cos(rad);
      const y2 = 140 + (i % 4 === 0 ? 131 : 127) * Math.sin(rad);
      const isLit = i <= 4 || i >= total - 4;
      list.push({ i, x1, y1, x2, y2, isLit });
    }
    return list;
  }, []);

  const stepDial = (delta: number) => {
    const next = FILTERS[(activeIdx + delta + FILTERS.length) % FILTERS.length];
    onSelect(next.value);
  };

  return (
    <div className="flex flex-col items-center gap-3 self-center lg:items-end lg:self-end">
      <div
        role="group"
        aria-label="Filter projects by category"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            stepDial(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            stepDial(-1);
          }
        }}
        onPointerDown={(e) => {
          dragStartRef.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (dragStartRef.current === null) return;
          const delta = e.clientX - dragStartRef.current;
          dragStartRef.current = null;
          if (Math.abs(delta) > 20) {
            stepDial(delta < 0 ? 1 : -1);
          }
        }}
        className="relative aspect-square w-[clamp(224px,60vw,264px)] cursor-grab select-none rounded-full bg-dark shadow-[0_22px_50px_rgba(17,17,17,0.18)] ring-1 ring-ink/10 active:cursor-grabbing focus-visible:outline-accent"
        style={{ containerType: "inline-size", touchAction: "pan-y" }}
      >
        <svg viewBox="0 0 280 280" className="h-full w-full">
          {/* Outer illuminated radial gauge ticks */}
          <g aria-hidden="true">
            {ticks.map((t) => (
              <line
                key={t.i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.isLit ? activeFilter.accent : "rgba(255,255,255,0.16)"}
                strokeWidth={t.isLit ? "2" : "1.1"}
                strokeLinecap="round"
                style={{ transition: "stroke 0.35s ease" }}
              />
            ))}
          </g>

          {/* 4 rotating annular category quadrants */}
          <g
            style={{
              transform: `rotate(${targetRotation}deg)`,
              transformOrigin: "140px 140px",
              transition: prefersReduced
                ? "none"
                : "transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {FILTERS.map((f, idx) => {
              const isSelected = f.value === filter;
              const centerDeg = -90 + idx * sectorDeg;
              const gapDeg = 3.5;
              const d = describeWedge(
                140,
                140,
                60,
                110,
                centerDeg - sectorDeg / 2 + gapDeg,
                centerDeg + sectorDeg / 2 - gapDeg
              );

              return (
                <path
                  key={f.value}
                  d={d}
                  onClick={() => onSelect(f.value)}
                  className="cursor-pointer"
                  fill={isSelected ? `${f.accent}33` : "rgba(255, 255, 255, 0.05)"}
                  stroke={isSelected ? f.accent : "rgba(255, 255, 255, 0.12)"}
                  strokeWidth={isSelected ? "1.6" : "0.9"}
                  style={{ transition: "fill 0.3s ease, stroke 0.3s ease" }}
                />
              );
            })}
          </g>
        </svg>

        {/* Accessible upright counter-rotating category buttons positioned on the 4 dial quadrants */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            transform: `rotate(${targetRotation}deg)`,
            transition: prefersReduced
              ? "none"
              : "transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {FILTERS.map((f, idx) => {
            const isSelected = f.value === filter;
            const centerDeg = -90 + idx * sectorDeg;
            const rad = (centerDeg * Math.PI) / 180;
            const rPct = (85 / 280) * 100;
            const leftPct = 50 + rPct * Math.cos(rad);
            const topPct = 50 + rPct * Math.sin(rad);

            return (
              <div
                key={f.value}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${f.label} (${f.count})`}
                  onClick={() => onSelect(f.value)}
                  className={cn(
                    "pointer-events-auto flex flex-col items-center justify-center rounded-full px-1.5 py-1 text-center transition-colors focus-visible:outline-accent",
                    isSelected ? "text-white" : "text-white/60 hover:text-white"
                  )}
                  style={{
                    minWidth: "44px",
                    minHeight: "44px",
                    transform: `rotate(${-targetRotation}deg)`,
                    transition: prefersReduced
                      ? "color 0.2s ease"
                      : "transform 0.62s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease",
                  }}
                >
                  <FilterIcon value={f.value} className="h-3.5 w-3.5" />
                  <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] leading-none">
                    {f.shortLabel}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Center circular hub showing active category & count */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/10 bg-[#141416] text-center shadow-inner"
          style={{ width: "41cqi", height: "41cqi" }}
        >
          <span
            className="font-bold tracking-[-0.02em] text-white leading-tight"
            style={{ fontSize: "clamp(12px, 5.4cqi, 15px)" }}
          >
            {activeFilter.label}
          </span>
          <span
            className="mt-0.5 font-mono tabular-nums text-white/60"
            style={{ fontSize: "clamp(9.5px, 3.8cqi, 11px)" }}
          >
            {activeFilter.count} works
          </span>
        </div>
      </div>

      {/* Compact tactile prev/next & active caption strip */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => stepDial(-1)}
          aria-label="Previous category"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <span className="min-w-[116px] text-center text-xs font-medium text-muted">
          {activeFilter.label} · {activeFilter.count}
        </span>

        <button
          type="button"
          onClick={() => stepDial(1)}
          aria-label="Next category"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function SelectedWorkSection() {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hasOpenedDialog, setHasOpenedDialog] = useState(false);

  const visibleProjects = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  );

  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.slug === selectedSlug) ?? null,
    [selectedSlug]
  );

  // Sync `?project=<slug>` for browser Back & scroll restoration
  useEffect(() => {
    const readFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get("project");
      if (slug && PROJECTS.some((p) => p.slug === slug)) {
        setHasOpenedDialog(true);
        setSelectedSlug(slug);
      } else {
        setSelectedSlug(null);
      }
    };
    readFromUrl();
    window.addEventListener("popstate", readFromUrl);
    return () => window.removeEventListener("popstate", readFromUrl);
  }, []);

  const openProject = useCallback((project: ProjectItem) => {
    setHasOpenedDialog(true);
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

  const stepProject = useCallback((delta: number) => {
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

  return (
    <section
      id="selected-work"
      aria-labelledby="selected-work-heading"
      className="scroll-mt-20 border-t border-hairline bg-canvas py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Header with Circle Dialer category filter (restored asymmetric deck below) */}
        <div className="mb-14 flex flex-col justify-between gap-8 lg:mb-20 lg:flex-row lg:items-end">
          <h2
            id="selected-work-heading"
            className="type-display text-ink text-[clamp(2.6rem,1.6rem+4vw,5.4rem)]"
          >
            Selected{" "}
            <span className="type-editorial-serif font-normal text-accent">
              Work
            </span>
          </h2>

          <CategoryCircleDialer filter={filter} onSelect={setFilter} />
        </div>

        {/* Near-fullscreen stacked deck — cards smoothly layer over each other */}
        <div className="space-y-8 lg:space-y-12">
          {visibleProjects.map((project, idx) => {
            const skin = CARD_SKINS[idx % CARD_SKINS.length];
            const topOffset = 82 + (idx % 4) * 14;

            return (
              <article
                key={project.slug}
                style={{ top: `${topOffset}px` }}
                className={cn(
                  "rounded-3xl p-4 sm:p-8 lg:sticky lg:p-10",
                  skin.wrapper
                )}
              >
                <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
                  {/* Left: editorial project info */}
                  <div className="flex h-full flex-col justify-between gap-6 lg:col-span-5">
                    <div>
                      <div className="flex items-center gap-4">
                        <span className={cn("text-xs font-medium", skin.muted)}>
                          {project.statusLabel}
                        </span>
                      </div>

                      <h3 className="type-display mt-5 text-[clamp(1.75rem,1.25rem+1.65vw,2.9rem)] leading-[1.02]">
                        {project.title}
                      </h3>

                      <p className={cn("mt-4 max-w-[46ch] text-[15px] leading-[1.68]", skin.muted)}>
                        {project.summary}
                      </p>

                      {project.tools && project.tools.length > 0 && (
                        <ul className="mt-5 flex flex-wrap gap-2">
                          {project.tools.map((tool) => (
                            <li
                              key={tool}
                              className={cn(
                                "rounded-full border px-3 py-1 text-[11px] font-medium",
                                skin.ghostBtn
                              )}
                            >
                              {tool}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className={cn("flex flex-wrap items-center gap-3 border-t pt-6", skin.divider)}>
                      <button
                        type="button"
                        onClick={() => openProject(project)}
                        className={cn(
                          "inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
                          skin.btn
                        )}
                      >
                        Inspect Project
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-5 text-xs font-medium uppercase tracking-[0.11em] transition-colors",
                            skin.ghostBtn
                          )}
                        >
                          Live Site
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-5 text-xs font-medium uppercase tracking-[0.11em] transition-colors",
                            skin.ghostBtn
                          )}
                        >
                          GitHub
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right: guaranteed direct crisp 16:9 poster image (zero optimizer proxy failures) */}
                  <div className="lg:col-span-7">
                    <button
                      type="button"
                      onClick={() => openProject(project)}
                      aria-label={`View project details for ${project.title}`}
                      className="group block w-full overflow-hidden rounded-2xl bg-black/5 text-left"
                    >
                      <div
                        className={cn(
                          "relative aspect-video w-full overflow-hidden rounded-2xl bg-surface",
                          project.lightPoster && "border border-hairline"
                        )}
                      >
                        <img
                          src={project.thumbnail}
                          alt={project.alt}
                          width={1920}
                          height={1080}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {hasOpenedDialog && (
        <ProjectDialog
          project={selectedProject}
          totalProjects={PROJECTS.length}
          onClose={closeProject}
          onPrev={() => stepProject(-1)}
          onNext={() => stepProject(1)}
        />
      )}
    </section>
  );
}
