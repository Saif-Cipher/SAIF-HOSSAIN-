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
        "fixed inset-x-0 top-0 z-50 transition-[color,opacity] duration-300",
        onDark ? "text-white" : "text-ink"
      )}
    >
      <a
        href="#intro"
        className="visually-hidden fixed top-3 left-3 z-[60] bg-ink px-4 py-2 text-sm font-medium text-canvas"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-18 max-w-[1480px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Block-letter brand mark: SAIF (h. removed per feedback) */}
        <a
          href="#home"
          className={cn(
            "inline-flex min-h-10 items-center rounded-full px-3.5 text-[16px] font-bold uppercase tracking-[0.14em] transition-colors",
            scrolled || onDark
              ? onDark
                ? "liquid-glass-nav-dark text-white"
                : "liquid-glass-nav text-ink"
              : "text-ink"
          )}
          aria-label="Saif Hossain — Home"
        >
          <span>SAIF</span>
          <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
        </a>

        {/* Liquid Glass primary navigation capsule */}
        <nav
          aria-label="Primary"
          className={cn(
            "hidden items-center gap-1 rounded-full p-1.5 transition-all duration-300 md:flex",
            onDark ? "liquid-glass-nav-dark" : "liquid-glass-nav"
          )}
        >
          {NAV_ITEMS.map((item) => {
            const targetId = item.href.slice(1);
            const isActive = activeId === targetId;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "inline-flex min-h-8 items-center rounded-full px-4 text-[13px] font-medium transition-all duration-200",
                  onDark
                    ? isActive
                      ? "liquid-glass-pill-dark text-white"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                    : isActive
                    ? "liquid-glass-pill text-ink"
                    : "text-ink/70 hover:bg-white/45 hover:text-ink"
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
              "inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-[11px] font-medium transition-colors",
              onDark
                ? "liquid-glass-nav-dark text-white/90 hover:text-white"
                : "liquid-glass-nav text-ink/85 hover:text-ink"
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
              "inline-flex h-10 w-10 items-center justify-center rounded-full md:hidden",
              onDark ? "liquid-glass-nav-dark text-white" : "liquid-glass-nav text-ink"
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
