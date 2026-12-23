import { ArrowUpRight, Mail } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { ASSET_MANIFEST } from "@/lib/asset-manifest";

export function ContactSection() {
  const resumeSrc = ASSET_MANIFEST.resume.src;
  const email = PROFILE.contactEmail;

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-hairline bg-canvas pt-24 pb-12 sm:pt-32 sm:pb-14"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="type-index text-accent">06 / Contact</p>
            <h2
              id="contact-heading"
              className="type-display mt-4 text-ink text-[clamp(2.6rem,1.5rem+4.8vw,6.4rem)] leading-[0.94]"
            >
              LET&apos;S BUILD
              <span className="block">
                SOMETHING{" "}
                <span className="type-editorial-serif font-normal text-accent">
                  extraordinary
                </span>
                .
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end lg:text-right">
            <p className="type-hand text-2xl text-accent -rotate-2">
              open for thoughtful builds
            </p>

            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-12 items-center gap-2.5 bg-ink px-6 text-xs font-medium uppercase tracking-[0.14em] text-canvas transition-colors hover:bg-accent"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {email}
              </a>
            )}

            {resumeSrc && (
              <a
                href={resumeSrc}
                download={ASSET_MANIFEST.resume.downloadName}
                className="inline-flex min-h-11 items-center gap-2 border border-ink px-5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-canvas"
              >
                Download Resume
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Verified public links grid */}
        <div className="mt-16 border-t border-hairline pt-10">
          <p className="type-index mb-6 text-muted">
            Verified Public Links
          </p>
          <ul className="grid grid-cols-1 gap-px bg-hairline sm:grid-cols-2 lg:grid-cols-3">
            {PROFILE.verifiedLinks.map((link) => (
              <li key={link.href} className="bg-canvas">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-20 items-center justify-between px-5 py-4 transition-colors hover:bg-surface"
                >
                  <div>
                    <span className="block text-base font-semibold tracking-[-0.02em] text-ink group-hover:text-accent">
                      {link.label}
                    </span>
                    {link.note && (
                      <span className="mt-0.5 block text-xs text-muted">
                        {link.note}
                      </span>
                    )}
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom colophon */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Saif Hossain · {PROFILE.location}
          </p>
          <p className="type-index text-[11px]">
            Pure White · Vibrant Red · Editorial Craft
          </p>
        </div>
      </div>
    </footer>
  );
}
