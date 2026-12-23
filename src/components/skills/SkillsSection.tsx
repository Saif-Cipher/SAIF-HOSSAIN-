import { SKILL_GROUPS } from "@/data/skills";
import { SkillIcon } from "@/components/shared/SkillIcon";

export function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-t border-hairline bg-canvas py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 border-b border-ink pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-index text-muted">04 / Technical Stack</p>
            <h2
              id="skills-heading"
              className="type-display mt-3 text-ink text-[clamp(2.3rem,1.5rem+3.2vw,4.5rem)]"
            >
              Tools &amp;{" "}
              <span className="type-editorial-serif font-normal text-accent">
                Capabilities
              </span>
            </h2>
          </div>
          <p className="max-w-[48ch] text-[15px] leading-[1.65] text-muted lg:col-span-5 lg:text-right">
            Tools and platforms used or explored across automation workflows,
            voice AI, web development, and creative production. No arbitrary
            ratings or progress bars.
          </p>
        </div>

        <div className="divide-y divide-hairline">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.category}
              className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12 lg:items-start"
            >
              <div className="flex items-baseline gap-4 lg:col-span-4">
                <span className="type-index text-accent">{group.index}</span>
                <h3 className="text-xl font-semibold tracking-[-0.025em] text-ink">
                  {group.category}
                </h3>
              </div>

              <ul className="flex flex-wrap gap-2.5 lg:col-span-8">
                {group.items.map((skill) => (
                  <li
                    key={skill.name}
                    className="inline-flex min-h-10 items-center gap-2.5 border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink"
                  >
                    <SkillIcon iconKey={skill.iconKey} className="h-4 w-4 shrink-0 text-ink" />
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
