import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import { PROJECTS, getProjectBySlug } from "@/data/projects";
import { cn, formatIndex } from "@/lib/utils";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} — Saif Hossain`,
      description: project.summary,
      url: `https://saifportfoliome.vercel.app/projects/${project.slug}`,
      type: "article",
      images: [
        {
          url: project.thumbnail,
          width: 1920,
          height: 1080,
          alt: project.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Saif Hossain`,
      description: project.summary,
      images: [project.thumbnail],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];
  const siteUrl = "https://saifportfoliome.vercel.app";
  const pageUrl = `${siteUrl}/projects/${project.slug}`;

  const projectJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${pageUrl}#work`,
        name: project.title,
        description: project.details,
        url: project.liveUrl ?? pageUrl,
        mainEntityOfPage: pageUrl,
        image: `${siteUrl}${project.thumbnail}`,
        genre: project.categoryLabel,
        creator: {
          "@type": "Person",
          "@id": `${siteUrl}/#person`,
          name: "Saif Hossain",
          url: siteUrl,
        },
        ...(project.tools && project.tools.length > 0
          ? { keywords: project.tools }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Selected Work",
            item: `${siteUrl}/#selected-work`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/#selected-work"
            className="editorial-link min-h-10 text-sm font-medium text-ink hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Selected Work
          </Link>
          <span className="type-index text-accent">
            {formatIndex(project.order, PROJECTS.length)}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="max-w-[920px]">
          <p className="type-index text-muted">
            {project.categoryLabel} · {project.statusLabel}
          </p>
          <h1 className="type-display mt-3 text-ink text-[clamp(2.2rem,1.4rem+3.2vw,4.5rem)] leading-[1.02]">
            {project.title}
          </h1>
          <p className="mt-6 text-lg leading-[1.68] text-ink/90">
            {project.details}
          </p>
        </div>

        <figure className="mt-10">
          <div
            className={cn(
              "relative aspect-video w-full overflow-hidden bg-surface",
              project.lightPoster && "border border-hairline"
            )}
          >
            <img
              src={project.thumbnail}
              alt={project.alt}
              width={1920}
              height={1080}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="mt-3 text-xs text-muted">
            {project.artworkNote}
          </figcaption>
        </figure>

        <div className="mt-12 grid grid-cols-1 gap-10 border-t border-hairline pt-10 md:grid-cols-12">
          <div className="space-y-6 md:col-span-7">
            {project.contextNote && (
              <p className="border-l-2 border-accent pl-4 text-base leading-[1.65] text-ink/85">
                {project.contextNote}
              </p>
            )}

            {(project.liveUrl || project.repoUrl) && (
              <div className="flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 bg-ink px-6 text-xs font-medium uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-accent"
                  >
                    Visit Live Site
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-ink px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    Source Repository
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6 md:col-span-5">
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
          </div>
        </div>

        <nav
          aria-label="Project navigation"
          className="mt-16 grid grid-cols-1 gap-4 border-t border-hairline pt-8 sm:grid-cols-2"
        >
          <Link
            href={`/projects/${prevProject.slug}`}
            className="group flex flex-col gap-1 border border-hairline p-5 transition-colors hover:border-ink"
          >
            <span className="type-index flex items-center gap-2 text-muted">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </span>
            <span className="text-lg font-semibold tracking-[-0.02em] text-ink group-hover:text-accent">
              {prevProject.title}
            </span>
          </Link>

          <Link
            href={`/projects/${nextProject.slug}`}
            className="group flex flex-col items-end gap-1 border border-hairline p-5 text-right transition-colors hover:border-ink"
          >
            <span className="type-index flex items-center gap-2 text-muted">
              Next
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-[-0.02em] text-ink group-hover:text-accent">
              {nextProject.title}
            </span>
          </Link>
        </nav>
      </main>
    </div>
  );
}
