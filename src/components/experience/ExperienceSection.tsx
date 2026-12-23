import { EXPERIENCE_ENTRIES } from "@/data/experience";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="border-t border-hairline bg-surface py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 border-b border-ink pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-index text-muted">05 / Experience</p>
            <h2
              id="experience-heading"
              className="type-display mt-3 text-ink text-[clamp(2.3rem,1.5rem+3.2vw,4.5rem)]"
            >
              Work{" "}
              <span className="type-editorial-serif font-normal text-accent">
                History
              </span>
            </h2>
          </div>
          <p className="max-w-[48ch] text-[15px] leading-[1.65] text-muted lg:col-span-5 lg:text-right">
            Verified internship experience only — product ownership is kept
            distinct from internship contributions.
          </p>
        </div>

        <div className="mt-12 space-y-12">
          {EXPERIENCE_ENTRIES.map((entry) => (
            <article
              key={entry.company}
              className="grid grid-cols-1 gap-10 border-b border-hairline pb-14 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <p className="type-index text-accent">{entry.period}</p>
                <p className="mt-1 text-xs text-muted">{entry.periodNote}</p>
                <h3 className="mt-4 text-2xl font-bold tracking-[-0.03em] text-ink">
                  {entry.company}
                </h3>
                <p className="mt-1 text-sm font-medium text-muted">
                  {entry.role} · {entry.location}
                </p>

                <div className="mt-6">
                  <p className="type-index text-[11px] text-muted">
                    Tools Associated
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {entry.tools.map((tool) => (
                      <li
                        key={tool}
                        className="border border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <p className="type-index text-[11px] text-muted">
                    Products Referenced in Context
                  </p>
                  <p className="mt-2 text-sm text-ink/80">
                    {entry.companyProductsReferenced.join(" · ")}
                  </p>
                </div>
              </div>

              <div className="space-y-8 lg:col-span-8 lg:border-l lg:border-hairline lg:pl-10">
                <p className="text-lg leading-[1.65] text-ink">
                  {entry.summary}
                </p>

                <div>
                  <h4 className="type-index text-muted">Key Contributions</h4>
                  <ul className="mt-4 space-y-3 text-[15px] leading-[1.65] text-ink/85">
                    {entry.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Voicium strictly nested inside Autolinium experience context */}
                <div className="border-l-2 border-accent bg-canvas p-6 sm:p-7">
                  <p className="type-index text-accent">Experience Context</p>
                  <h4 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-ink">
                    {entry.voiciumContext.title}
                  </h4>
                  <p className="mt-3 text-[15px] leading-[1.68] text-muted">
                    {entry.voiciumContext.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
