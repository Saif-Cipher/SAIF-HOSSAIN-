"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight, Mail } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { ASSET_MANIFEST } from "@/lib/asset-manifest";
import { ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function ContactSection() {
  const footerRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const resumeSrc = ASSET_MANIFEST.resume.src;
  const email = PROFILE.contactEmail;

  // Lights-going-down transition from Pure White -> Obsidian #0E0E0E (reference video)
  useEffect(() => {
    if (prefersReduced) return;
    ensureGsapRegistered();
    const el = footerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { backgroundColor: "#FFFFFF" },
        {
          backgroundColor: "#0E0E0E",
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            end: "top 38%",
            scrub: 0.4,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <footer
      id="contact"
      ref={footerRef}
      aria-labelledby="contact-heading"
      className="bg-dark pt-28 pb-12 text-white sm:pt-36 sm:pb-14"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-9">
            <h2
              id="contact-heading"
              className="type-display text-white text-[clamp(2.6rem,1.5rem+5vw,6.8rem)] leading-[0.94]"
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

          <div className="flex flex-col items-start gap-4 lg:col-span-3 lg:items-end lg:text-right">
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-ink"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {email}
              </a>
            )}

            {resumeSrc && (
              <a
                href={resumeSrc}
                download={ASSET_MANIFEST.resume.downloadName}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-accent hover:bg-accent"
              >
                Download Resume
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Verified Public Links */}
        <div className="mt-20 border-t border-white/12 pt-10">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROFILE.verifiedLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-20 items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 transition-colors hover:border-accent hover:bg-white/[0.06]"
                >
                  <div>
                    <span className="block text-base font-semibold tracking-[-0.02em] text-white group-hover:text-accent">
                      {link.label}
                    </span>
                    {link.note && (
                      <span className="mt-0.5 block text-xs text-white/55">
                        {link.note}
                      </span>
                    )}
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14 border-t border-white/12 pt-6 text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} Saif Hossain · {PROFILE.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
