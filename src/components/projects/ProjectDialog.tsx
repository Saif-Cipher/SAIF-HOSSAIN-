"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, X } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { cn, formatIndex } from "@/lib/utils";

interface ProjectDialogProps {
  project: ProjectItem | null;
  totalProjects: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ProjectDialog({
  project,
  totalProjects,
  onClose,
  onPrev,
  onNext,
}: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
        closeBtnRef.current?.focus();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  // Safari fallback for `closedby="any"` light dismiss (Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Arrow keys move between projects while modal is open
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onPrev, onNext]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="project-dialog-title"
      className="project-dialog"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
    >
      {project && (
        <article className="bg-canvas text-ink shadow-2xl">
          {/* Top control strip */}
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline bg-canvas/95 px-5 py-4 backdrop-blur-sm sm:px-8">
            <div className="flex items-center gap-4">
              <span className="type-index text-accent">
                {formatIndex(project.order, totalProjects)}
              </span>
              <span className="hidden h-3 w-px bg-hairline sm:block" aria-hidden="true" />
              <span className="type-index hidden text-muted sm:inline">
                {project.categoryLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous project"
                className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-ink transition-colors hover:border-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next project"
                className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-ink transition-colors hover:border-ink"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close project detail"
                className="inline-flex h-10 items-center gap-2 border border-ink bg-ink px-4 text-xs font-medium uppercase tracking-[0.12em] text-canvas transition-colors hover:border-accent hover:bg-accent"
              >
                Close
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 16:9 poster visual */}
          <div className="bg-surface p-4 sm:p-8">
            <div
              className={cn(
                "relative aspect-video w-full overflow-hidden bg-surface",
                project.lightPoster && "border border-hairline"
              )}
            >
              <Image
                src={project.thumbnail}
                alt={project.alt}
                fill
                sizes="(max-width: 1040px) 100vw, 1000px"
                className="object-cover"
                priority
              />
            </div>
            <p className="mt-3 text-xs text-muted">{project.artworkNote}</p>
          </div>

          {/* Content body */}
          <div className="grid grid-cols-1 gap-8 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="type-index text-muted">{project.statusLabel}</p>
              <h1
                id="project-dialog-title"
                className="type-display mt-3 text-ink text-[clamp(1.75rem,1.3rem+1.8vw,2.9rem)] leading-[1.04]"
              >
                {project.title}
              </h1>
              <p className="mt-5 text-base leading-[1.7] text-ink/90">
                {project.details}
              </p>

              {project.contextNote && (
                <p className="mt-4 border-l-2 border-accent pl-4 text-sm leading-[1.6] text-muted">
                  {project.contextNote}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 bg-ink px-5 text-xs font-medium uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-accent"
                  >
                    Visit Live Site
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-ink px-5 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    Source Repository
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 border border-hairline px-5 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink"
                >
                  Open Full Page
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="space-y-6 border-t border-hairline pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {project.tools && project.tools.length > 0 && (
                <div>
                  <h2 className="type-index text-muted">Verified Tools Discussed</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {project.tools.map((tool) => (
                      <li
                        key={tool}
                        className="border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.pendingVerification && project.pendingVerification.length > 0 && (
                <div>
                  <h2 className="type-index text-muted">Details Pending Verification</h2>
                  <ul className="mt-3 space-y-1.5 text-sm text-muted">
                    {project.pendingVerification.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-hairline pt-4">
                <p className="type-index text-[10px] text-muted">
                  Keyboard: Esc to close · ← / → to browse
                </p>
              </div>
            </div>
          </div>
        </article>
      )}
    </dialog>
  );
}
