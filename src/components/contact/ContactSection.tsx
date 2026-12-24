"use client";

import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowUpRight,
  Code2,
  Globe,
  Instagram,
  Layers,
  Linkedin,
  Mail,
  Sparkles,
  Watch,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import { ensureGsapRegistered } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

type BadgeVariant = "plain" | "disc" | "soft" | "solid" | "aura";

interface CircularLinkSpec {
  label: string;
  href: string;
  ringText: string;
  variant: BadgeVariant;
  icon: "linkedin" | "instagram" | "globe" | "github" | "sparkles" | "watch" | "layers" | "code";
}

const CIRCULAR_LINKS: CircularLinkSpec[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/saif-hossain-845525380",
    ringText: "LinkedIn · LinkedIn · LinkedIn · ",
    variant: "disc",
    icon: "linkedin",
  },
  {
    label: "Instagram — @rig_and_code",
    href: "https://instagram.com/rig_and_code",
    ringText: "@rig_and_code · @rig_and_code · ",
    variant: "solid",
    icon: "instagram",
  },
  {
    label: "Live Portfolio",
    href: "https://saifportfolio-nine.vercel.app/",
    ringText: "Live Portfolio · Live Portfolio · ",
    variant: "plain",
    icon: "globe",
  },
  {
    label: "GitHub — Time and Tide",
    href: "https://github.com/Saif-Cipher/TIme-Tide",
    ringText: "GitHub · Time & Tide · GitHub · ",
    variant: "soft",
    icon: "github",
  },
  {
    label: "NeoCut Digital",
    href: "https://neocutdigital.vercel.app/",
    ringText: "NeoCut Digital · NeoCut Digital · ",
    variant: "aura",
    icon: "sparkles",
  },
  {
    label: "Time and Tide",
    href: "https://t-ime-tide.vercel.app/",
    ringText: "Time and Tide · Time and Tide · ",
    variant: "disc",
    icon: "watch",
  },
  {
    label: "Sumeri",
    href: "https://sumeri.vercel.app/",
    ringText: "Sumeri · Sumeri · Sumeri · Sumeri · ",
    variant: "plain",
    icon: "layers",
  },
  {
    label: "SI Enterprise",
    href: "https://sienterprise.vercel.app/",
    ringText: "SI Enterprise · SI Enterprise · ",
    variant: "soft",
    icon: "code",
  },
];

function BadgeIcon({ icon, className }: { icon: CircularLinkSpec["icon"]; className?: string }) {
  switch (icon) {
    case "linkedin":
      return <Linkedin className={className} aria-hidden="true" />;
    case "instagram":
      return <Instagram className={className} aria-hidden="true" />;
    case "globe":
      return <Globe className={className} aria-hidden="true" />;
    case "github":
      return <Code2 className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "watch":
      return <Watch className={className} aria-hidden="true" />;
    case "layers":
      return <Layers className={className} aria-hidden="true" />;
    case "code":
      return <ArrowUpRight className={className} aria-hidden="true" />;
  }
}

/**
 * Circular Text link badge inspired by @algorizetech/avara-circular-text:
 *   - Slow clockwise SVG <textPath> rotation (headlines only — no sub-captions)
 *   - Hover fills smoothly with vibrant red #E50914 / crisp contrast
 *   - Center icon executes Avara's diagonal Roll transition on hover
 */
function CircularLinkBadge({ item, paused }: { item: CircularLinkSpec; paused: boolean }) {
  const pathId = useId().replace(/:/g, "");
  const isSolid = item.variant === "solid";

  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={item.label}
      className={cn(
        "avara-badge group relative flex aspect-square w-[clamp(124px,37vw,156px)] sm:w-[clamp(134px,18vw,156px)] items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95",
        item.variant === "plain" && "border border-white/15 bg-transparent hover:border-accent hover:bg-accent active:border-accent active:bg-accent",
        item.variant === "disc" && "border border-white/18 bg-white/[0.06] shadow-[0_12px_36px_rgba(0,0,0,0.35)] hover:border-accent hover:bg-accent active:border-accent active:bg-accent",
        item.variant === "soft" && "border border-white/10 bg-white/[0.09] hover:border-accent hover:bg-accent active:border-accent active:bg-accent",
        item.variant === "solid" && "border border-accent bg-accent hover:border-white hover:bg-white active:border-white active:bg-white",
        item.variant === "aura" && "border border-white/20 bg-white/[0.05] shadow-[0_0_40px_rgba(229,9,20,0.18)] hover:border-accent hover:bg-accent active:border-accent active:bg-accent"
      )}
    >
      {/* Rotating SVG circular headline text */}
      <svg
        viewBox="0 0 156 156"
        aria-hidden="true"
        className="avara-spin h-full w-full"
        style={{ animationPlayState: paused ? "paused" : "running" }}
      >
        <defs>
          <path
            id={`circle-${pathId}`}
            d="M 78,78 m -59,0 a 59,59 0 1,1 118,0 a 59,59 0 1,1 -118,0"
          />
        </defs>
        <text
          className={cn(
            "text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300",
            isSolid
              ? "fill-white group-hover:fill-ink"
              : "fill-white/85 group-hover:fill-white"
          )}
        >
          <textPath href={`#circle-${pathId}`} startOffset="0%">
            {item.ringText}
          </textPath>
        </text>
      </svg>

      {/* Center icon button chip with Avara Roll hover transition */}
      <span
        className={cn(
          "absolute flex h-12 w-12 items-center justify-center overflow-hidden rounded-full transition-colors duration-300",
          isSolid
            ? "bg-white text-ink group-hover:bg-ink group-hover:text-white"
            : "bg-white text-ink group-hover:bg-ink group-hover:text-white"
        )}
      >
        <span className="avara-roll-out">
          <BadgeIcon icon={item.icon} className="h-5 w-5" />
        </span>
        <span className="avara-roll-in">
          <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
        </span>
      </span>
    </a>
  );
}

export function ContactSection() {
  const footerRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [inView, setInView] = useState(false);
  const email = PROFILE.contactEmail;

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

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
      className="scroll-mt-20 bg-dark pt-28 pb-14 text-white sm:pt-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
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

          <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-ink"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {email}
              </a>
            )}
          </div>
        </div>

        {/* Avara Circular Text badge grid (headlines only!) */}
        <div className="mt-16 border-t border-white/12 pt-12 sm:mt-20 sm:pt-14">
          <ul className="grid grid-cols-2 place-items-center gap-4 sm:grid-cols-4 sm:gap-8 lg:gap-10">
            {CIRCULAR_LINKS.map((item) => (
              <li key={item.href}>
                <CircularLinkBadge item={item} paused={!inView || prefersReduced} />
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 border-t border-white/12 pt-6 text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} Saif Hossain · {PROFILE.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
