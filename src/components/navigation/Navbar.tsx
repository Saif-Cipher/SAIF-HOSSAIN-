"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Work", href: "#selected-work" },
  { label: "Journey", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const sections = [
      { id: "home", nav: "" },
      { id: "intro", nav: "" },
      { id: "about", nav: "about" },
      { id: "skills", nav: "skills" },
      { id: "selected-work", nav: "selected-work" },
      { id: "experience", nav: "experience" },
      { id: "contact", nav: "contact" },
    ];

    let rafId = 0;
    const update = () => {
      rafId = 0;
      setScrolled(window.scrollY > 40);

      const contactEl = document.getElementById("contact");
      if (contactEl) {
        setOnDark(contactEl.getBoundingClientRect().top <= 72);
      }

      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= docHeight - 60) {
        setActiveId("contact");
        return;
      }

      const threshold = Math.max(140, window.innerHeight * 0.28);
      let current = "";
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = sec.nav;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,border-color,backdrop-filter] duration-300",
        onDark
          ? "border-b border-white/10 bg-dark/85 text-white backdrop-blur-md"
          : scrolled
          ? "border-b border-hairline/70 bg-canvas/88 text-ink backdrop-blur-md"
          : "border-b border-transparent bg-transparent text-ink"
      )}
    >
      <a
        href="#intro"
        className="visually-hidden fixed top-3 left-3 z-[60] bg-ink px-4 py-2 text-sm font-medium text-canvas"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Reference-matched wordmark: Saif h. */}
        <a
          href="#home"
          className="inline-flex min-h-11 items-baseline gap-1 text-[17px] font-bold tracking-[-0.03em]"
          aria-label="Saif Hossain — Home"
        >
          <span>Saif</span>
          <span className="font-serif text-[21px] italic font-normal text-accent">
            h.
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const targetId = item.href.slice(1);
            const isActive = activeId === targetId;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "editorial-link min-h-10 text-[13px] font-medium transition-colors",
                  onDark
                    ? isActive
                      ? "text-white"
                      : "text-white/65 hover:text-white"
                    : isActive
                    ? "text-ink"
                    : "text-ink/60 hover:text-ink"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#intro"
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-medium transition-colors",
              onDark
                ? "border-white/20 text-white/80 hover:border-accent hover:text-white"
                : "border-ink/15 bg-canvas/70 text-ink/75 hover:border-ink hover:text-ink"
            )}
          >
            Skip intro
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full border md:hidden",
              onDark ? "border-white/20 text-white" : "border-ink/15 bg-canvas/80 text-ink"
            )}
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile"
          className="border-t border-hairline bg-canvas px-5 py-6 text-ink md:hidden"
        >
          <ul className="flex flex-col divide-y divide-hairline">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between py-2 text-lg font-medium tracking-[-0.02em] text-ink hover:text-accent"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
