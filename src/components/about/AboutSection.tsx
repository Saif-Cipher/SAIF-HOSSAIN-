"use client";

import Image from "next/image";
import { PROFILE } from "@/data/profile";
import { ASSET_MANIFEST } from "@/lib/asset-manifest";

export function AboutSection() {
  const portraitSrc = ASSET_MANIFEST.portrait.src;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-hairline bg-surface py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 lg:items-start">
          {/* Portrait plate — uses actual portrait once supplied; editorial monogram until then (no fake/AI portrait) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            {portraitSrc ? (
              <figure className="max-w-[460px]">
                <div className="relative aspect-[4/4.3] w-full overflow-hidden border border-hairline bg-canvas">
                  <Image
                    src={portraitSrc}
                    alt={ASSET_MANIFEST.portrait.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 460px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="type-index mt-3 text-muted">
                  Saif Hossain — {PROFILE.location}
                </figcaption>
              </figure>
            ) : (
              <div className="flex aspect-[4/3.6] max-w-[460px] w-full flex-col justify-between border border-ink/15 bg-canvas p-7 sm:p-9">
                <div className="flex items-center justify-between">
                  <span className="type-index text-muted">Portrait Frame</span>
                  <span className="type-index text-accent">SH · 01</span>
                </div>

                <div className="my-auto text-center">
                  <p
                    className="type-display text-ink select-none text-[clamp(4.6rem,3.6rem+3.5vw,7.4rem)] leading-none"
                    aria-hidden="true"
                  >
                    {PROFILE.monogram}
                    <span className="text-accent">.</span>
                  </p>
                  <p className="type-hand mt-3 text-2xl -rotate-2">
                    automation · web · film
                  </p>
                </div>

                <div className="border-t border-hairline pt-4">
                  <p className="type-index text-[11px] text-muted">
                    Supplied portrait pending · {PROFILE.location}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Editorial bio */}
          <div className="lg:col-span-7 lg:pl-6">
            <p className="type-index text-muted">03 / About</p>
            <h2
              id="about-heading"
              className="type-display mt-3 text-ink text-[clamp(2.2rem,1.4rem+3vw,4.25rem)] leading-[1.02]"
            >
              Systems thinking,{" "}
              <span className="type-editorial-serif font-normal text-accent">
                editorial craft
              </span>
              .
            </h2>

            <p className="mt-8 max-w-[62ch] text-xl leading-[1.55] tracking-[-0.015em] text-ink">
              {PROFILE.aboutFirstPerson}
            </p>

            <p className="mt-6 max-w-[62ch] text-base leading-[1.75] text-muted">
              {PROFILE.aboutDetails}
            </p>

            <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-hairline pt-8 sm:grid-cols-2">
              <div>
                <dt className="type-index text-muted">Base</dt>
                <dd className="mt-1.5 text-base font-medium text-ink">
                  {PROFILE.location}
                </dd>
              </div>
              <div>
                <dt className="type-index text-muted">Primary Focus</dt>
                <dd className="mt-1.5 text-base font-medium text-ink">
                  AI Automation &amp; Workflow Engineering
                </dd>
              </div>
              <div>
                <dt className="type-index text-muted">Additional Practice</dt>
                <dd className="mt-1.5 text-base font-medium text-ink">
                  Web Development &amp; Video Production
                </dd>
              </div>
              <div>
                <dt className="type-index text-muted">Documented Works</dt>
                <dd className="mt-1.5 text-base font-medium text-ink">
                  7 Automation · 4 Web · 8 Video Categories
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
