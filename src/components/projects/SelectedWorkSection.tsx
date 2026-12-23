"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS, type ProjectCategory, type ProjectItem } from "@/data/projects";
import { cn, formatIndex } from "@/lib/utils";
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

/**
 * Alternating editorial card skins matching the reference video's stacked deck:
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

export function SelectedWorkSection() {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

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
      className="border-t border-hairline bg-canvas py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Clean header + minimal filter pills (NO category head tags) */}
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
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors",
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-hairline bg-canvas text-ink hover:border-ink"
                  )}
                >
                  <span>{f.label}</span>
                  <span
                    className={cn(
                      "tabular-nums text-[11px]",
                      active ? "text-white/70" : "text-muted"
                    )}
                  >
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>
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
                  "rounded-3xl p-5 sm:p-8 lg:sticky lg:p-10",
                  skin.wrapper
                )}
              >
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                  {/* Left: editorial project info */}
                  <div className="flex h-full flex-col justify-between gap-6 lg:col-span-5">
                    <div>
                      <div className="flex items-center gap-4">
                        <span className={cn("type-index tabular-nums", skin.index)}>
                          {formatIndex(project.order, PROJECTS.length)}
                        </span>
                        <span className={cn("text-xs", skin.muted)}>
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
                          loading={idx < 3 ? "eager" : "lazy"}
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

      <ProjectDialog
        project={selectedProject}
        totalProjects={PROJECTS.length}
        onClose={closeProject}
        onPrev={() => stepProject(-1)}
        onNext={() => stepProject(1)}
      />
    </section>
  );
}
