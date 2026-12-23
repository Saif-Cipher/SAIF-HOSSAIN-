"use client";

import { useEffect, useState } from "react";
import { ArrowDownRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Selected Work", href: "#selected-work" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = [
      { id: "home", nav: "home" },
      { id: "intro", nav: "home" },
      { id: "selected-work", nav: "selected-work" },
      { id: "about", nav: "about" },
      { id: "skills", nav: "skills" },
      { id: "experience", nav: "experience" },
      { id: "contact", nav: "contact" },
    ];

    let rafId = 0;
    const updateActive = () => {
      rafId = 0;
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= docHeight - 60) {
        setActiveId("contact");
        return;
      }

      const threshold = Math.max(140, window.innerHeight * 0.28);
      let current = "home";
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
      if (!rafId) rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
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
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled
          ? "border-b border-hairline bg-canvas/92 backdrop-blur-md"
          : "border-b border-transparent bg-canvas/75 backdrop-blur-[2px]"
      )}
    >
      <a
        href="#intro"
        className="visually-hidden fixed top-3 left-3 z-[60] bg-ink px-4 py-2 text-sm font-medium text-canvas"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <a
          href="#home"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[-0.03em] text-ink"
          aria-label="Saif Hossain — Home"
        >
          <span>SAIF HOSSAIN</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const targetId = item.href.slice(1);
            const isActive = activeId === targetId;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "editorial-link min-h-11 text-[13px] font-medium tracking-[-0.01em] transition-colors",
                  isActive ? "text-ink" : "text-muted hover:text-ink"
                )}
              >
                {item.label}
                {isActive && (
                  <span
                    className="h-1 w-1 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}

          <a
            href="#intro"
            className="inline-flex min-h-9 items-center gap-1 border border-ink px-3.5 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-canvas"
          >
            Skip Intro
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <a
            href="#intro"
            className="inline-flex min-h-10 items-center border border-hairline px-3 text-[11px] font-medium uppercase tracking-[0.1em] text-ink"
          >
            Skip
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-canvas text-ink transition-colors hover:border-ink"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile"
          className="border-t border-hairline bg-canvas px-5 py-6 md:hidden"
        >
          <ul className="flex flex-col divide-y divide-hairline">
            {NAV_ITEMS.map((item, idx) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between py-2 text-lg font-medium tracking-[-0.02em] text-ink hover:text-accent"
                >
                  <span>{item.label}</span>
                  <span className="type-index text-muted">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
