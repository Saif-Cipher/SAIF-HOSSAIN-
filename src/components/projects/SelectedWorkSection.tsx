"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import {
  AUTOMATION_PROJECTS,
  CATEGORY_META,
  PROJECTS,
  VIDEO_PROJECTS,
  WEB_PROJECTS,
  type ProjectItem,
} from "@/data/projects";
import { EDITORIAL_EASE, ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn, formatIndex } from "@/lib/utils";
import { ProjectDialog } from "./ProjectDialog";

interface PosterButtonProps {
  project: ProjectItem;
  total: number;
  onOpen: (project: ProjectItem) => void;
  variant?: "feature" | "standard" | "compact";
  className?: string;
}

function PosterItem({
  project,
  total,
  onOpen,
  variant = "standard",
  className,
}: PosterButtonProps) {
  return (
    <article
      data-work-reveal
      className={cn("group flex flex-col", className)}
    >
      <button
        type="button"
        onClick={() => onOpen(project)}
        className="poster-trigger block w-full text-left"
        aria-label={`View project details for ${project.title}`}
      >
        <div
          className={cn(
            "poster-frame relative aspect-video w-full overflow-hidden bg-surface",
            project.lightPoster && "border border-hairline"
          )}
        >
          <Image
            src={project.thumbnail}
            alt={project.alt}
            fill
            sizes={
              variant === "feature"
                ? "(max-width: 1024px) 100vw, 1200px"
                : variant === "compact"
                ? "(max-width: 768px) 100vw, 440px"
                : "(max-width: 1024px) 100vw, 720px"
            }
            className="object-cover"
          />
        </div>

        <div className="mt-4 flex items-start justify-between gap-4 border-t border-hairline pt-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="type-index text-accent">
                {formatIndex(project.order, total)}
              </span>
              <span className="type-index text-[11px] text-muted">
                {project.statusLabel}
              </span>
            </div>

            <h4
              className={cn(
                "mt-2 font-semibold tracking-[-0.025em] text-ink transition-colors group-hover:text-accent",
                variant === "feature"
                  ? "text-[clamp(1.45rem,1.1rem+1.1vw,2.25rem)] leading-[1.08]"
                  : variant === "compact"
                  ? "text-lg leading-[1.2]"
                  : "text-[clamp(1.2rem,1rem+0.6vw,1.6rem)] leading-[1.15]"
              )}
            >
              {project.title}
            </h4>

            <p className="mt-2 max-w-[60ch] text-[14px] leading-[1.6] text-muted">
              {project.summary}
            </p>
          </div>

          <span
            className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-hairline text-ink transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-canvas"
            aria-hidden="true"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </button>

      {/* Direct verified external links without requiring modal open */}
      {(project.liveUrl || project.repoUrl) && (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link type-index min-h-8 text-[11px] text-ink hover:text-accent"
            >
              Live Site
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link type-index min-h-8 text-[11px] text-muted hover:text-ink"
            >
              GitHub Repo
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export function SelectedWorkSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const total = PROJECTS.length;
  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.slug === selectedSlug) ?? null,
    [selectedSlug]
  );

  // Sync URL query param `?project=<slug>` so browser Back closes the overlay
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

  useEffect(() => {
    if (prefersReduced) return;
    ensureGsapRegistered();
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-work-reveal]").forEach((node) => {
        gsap.from(node, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          ease: EDITORIAL_EASE,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: node,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, [prefersReduced]);

  const [a1, a2, a3, a4, a5, a6, a7] = AUTOMATION_PROJECTS;
  const [w1, w2, w3, w4] = WEB_PROJECTS;
  const [v1, v2, v3, v4, v5, v6, v7, v8] = VIDEO_PROJECTS;

  return (
    <section
      id="selected-work"
      ref={sectionRef}
      aria-labelledby="selected-work-heading"
      className="border-t border-hairline bg-canvas py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section header */}
        <div className="flex flex-col justify-between gap-8 border-b border-ink pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="type-index text-muted">02 / Selected Work</p>
            <h2
              id="selected-work-heading"
              className="type-display mt-3 text-ink text-[clamp(2.5rem,1.6rem+3.8vw,5.25rem)]"
            >
              Selected{" "}
              <span className="type-editorial-serif font-normal text-accent">
                Work
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {Object.values(CATEGORY_META).map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="inline-flex min-h-10 items-center gap-2 border border-hairline px-4 text-xs font-medium uppercase tracking-[0.11em] text-ink transition-colors hover:border-ink hover:bg-surface"
              >
                <span className="text-accent">{cat.code}</span>
                <span>{cat.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* ================================================================
            A. AI AUTOMATION & WORKFLOW SYSTEMS — EXACTLY 7 PROJECTS
        ================================================================ */}
        <div id={CATEGORY_META.automation.id} className="scroll-mt-24 pt-20 sm:pt-28">
          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="type-index text-accent">
                {CATEGORY_META.automation.code} · {CATEGORY_META.automation.label} (7 Projects)
              </p>
              <h3 className="type-display mt-2 text-ink text-[clamp(1.9rem,1.3rem+2vw,3.3rem)]">
                {CATEGORY_META.automation.headline}
              </h3>
            </div>
            <p className="max-w-[52ch] text-[15px] leading-[1.65] text-muted lg:col-span-5 lg:text-right">
              {CATEGORY_META.automation.description}
            </p>
          </div>

          {/* 01 — Featured full-width asymmetric split */}
          <PosterItem project={a1} total={total} onOpen={openProject} variant="feature" />

          {/* 02 & 03 — Asymmetric 7 / 5 staggered pair */}
          <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
            <PosterItem
              project={a2}
              total={total}
              onOpen={openProject}
              className="lg:col-span-7"
            />
            <PosterItem
              project={a3}
              total={total}
              onOpen={openProject}
              variant="compact"
              className="lg:col-span-5 lg:mt-20"
            />
          </div>

          {/* 04 & 05 — Inverted 5 / 7 staggered pair */}
          <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
            <PosterItem
              project={a4}
              total={total}
              onOpen={openProject}
              variant="compact"
              className="lg:col-span-5 lg:mt-16"
            />
            <PosterItem
              project={a5}
              total={total}
              onOpen={openProject}
              className="lg:col-span-7"
            />
          </div>

          {/* 06 — Offset wide */}
          <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:items-center">
            <PosterItem
              project={a6}
              total={total}
              onOpen={openProject}
              className="lg:col-span-8"
            />
            <div className="hidden lg:col-span-4 lg:flex lg:flex-col lg:pl-8">
              <span className="type-hand text-3xl text-accent -rotate-3">
                exact 7 confirmed systems
              </span>
              <p className="mt-4 text-sm leading-[1.7] text-muted">
                This list reflects only the seven projects verified in the
                corrected inventory. Additional workflow details and live
                screenshots will be attached as each case study is documented.
              </p>
            </div>
          </div>

          {/* 07 — Full-width editorial centerpiece */}
          <div className="mt-16 lg:mt-24">
            <PosterItem
              project={a7}
              total={total}
              onOpen={openProject}
              variant="feature"
            />
          </div>
        </div>

        {/* ================================================================
            B. WEBSITES & APPLICATIONS — 4 PROJECTS
        ================================================================ */}
        <div
          id={CATEGORY_META.web.id}
          className="mt-28 scroll-mt-24 border-t border-hairline pt-20 sm:mt-36 sm:pt-24"
        >
          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="type-index text-accent">
                {CATEGORY_META.web.code} · {CATEGORY_META.web.label} (4 Projects)
              </p>
              <h3 className="type-display mt-2 text-ink text-[clamp(1.9rem,1.3rem+2vw,3.3rem)]">
                {CATEGORY_META.web.headline}
              </h3>
            </div>
            <p className="max-w-[52ch] text-[15px] leading-[1.65] text-muted lg:col-span-5 lg:text-right">
              {CATEGORY_META.web.description}
            </p>
          </div>

          {/* 08 Time and Tide — Featured */}
          <PosterItem project={w1} total={total} onOpen={openProject} variant="feature" />

          {/* 09 Sumeri & 10 NeoCut Digital */}
          <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
            <PosterItem
              project={w2}
              total={total}
              onOpen={openProject}
              className="lg:col-span-6"
            />
            <PosterItem
              project={w3}
              total={total}
              onOpen={openProject}
              className="lg:col-span-6 lg:mt-20"
            />
          </div>

          {/* 11 SI Enterprise — Right-shifted editorial band */}
          <div className="mt-16 grid grid-cols-1 lg:mt-24 lg:grid-cols-12">
            <PosterItem
              project={w4}
              total={total}
              onOpen={openProject}
              className="lg:col-span-8 lg:col-start-5"
            />
          </div>
        </div>

        {/* ================================================================
            C. VIDEO & CREATIVE PRODUCTION — 8 CATEGORIES
        ================================================================ */}
        <div
          id={CATEGORY_META.video.id}
          className="mt-28 scroll-mt-24 border-t border-hairline pt-20 sm:mt-36 sm:pt-24"
        >
          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="type-index text-accent">
                {CATEGORY_META.video.code} · {CATEGORY_META.video.label} (8 Categories)
              </p>
              <h3 className="type-display mt-2 text-ink text-[clamp(1.9rem,1.3rem+2vw,3.3rem)]">
                {CATEGORY_META.video.headline}
              </h3>
            </div>
            <p className="max-w-[52ch] text-[15px] leading-[1.65] text-muted lg:col-span-5 lg:text-right">
              {CATEGORY_META.video.description}
            </p>
          </div>

          {/* 12 Freelance Video Editing & 13 Brand Promo */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            <PosterItem
              project={v1}
              total={total}
              onOpen={openProject}
              className="lg:col-span-7"
            />
            <PosterItem
              project={v2}
              total={total}
              onOpen={openProject}
              variant="compact"
              className="lg:col-span-5 lg:mt-16"
            />
          </div>

          {/* 14 AI Explainer Videos — asymmetric left-wide showcase */}
          <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:items-center">
            <PosterItem
              project={v3}
              total={total}
              onOpen={openProject}
              className="lg:col-span-8"
            />
            <div className="hidden lg:col-span-4 lg:flex lg:flex-col lg:pl-8">
              <span className="type-hand text-3xl text-accent -rotate-2">
                story × rhythm
              </span>
              <p className="mt-4 text-sm leading-[1.7] text-muted">
                Combining post-production pacing with AI-assisted visual
                production across brand films, explainers, and social formats.
              </p>
            </div>
          </div>

          {/* 15 Cinematic Video Edits — Full-width showstopper */}
          <div className="mt-16 lg:mt-24">
            <PosterItem
              project={v4}
              total={total}
              onOpen={openProject}
              variant="feature"
            />
          </div>

          {/* 16 Kids Animation, 17 Medical Explainer, 18 Product Promo — 3-up editorial row */}
          <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2 lg:mt-24 lg:grid-cols-3">
            <PosterItem project={v5} total={total} onOpen={openProject} variant="compact" />
            <PosterItem project={v6} total={total} onOpen={openProject} variant="compact" />
            <PosterItem project={v7} total={total} onOpen={openProject} variant="compact" />
          </div>

          {/* 19 Autolinium Social & Promo — Right-weighted editorial close */}
          <div className="mt-16 grid grid-cols-1 lg:mt-24 lg:grid-cols-12">
            <PosterItem
              project={v8}
              total={total}
              onOpen={openProject}
              className="lg:col-span-9 lg:col-start-4"
            />
          </div>
        </div>
      </div>

      <ProjectDialog
        project={selectedProject}
        totalProjects={total}
        onClose={closeProject}
        onPrev={() => stepProject(-1)}
        onNext={() => stepProject(1)}
      />
    </section>
  );
}
