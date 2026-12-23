"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Work", href: "#selected-work" },
  { label: "Journey", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;

/**
 * Navigation bar featuring an elastic Prism Tabs lens capsule
 * inspired by @moonshot/prism-tabs:
 *   - Refractive glass pill springs smoothly horizontally to wrap the active tab
 *   - Magnifies active label subtly (1.08x) inside the lens
 *   - Subtle prismatic cyan / magenta / red rim dispersion along curved ends
 *   - Adapts seamlessly over dark obsidian Contact footer
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("about");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const displayId = hoveredId ?? activeId;

  const measurePill = useCallback((id: string) => {
    const navEl = navRef.current;
    const itemEl = itemRefs.current[id];
    if (!navEl || !itemEl) return;
    const navRect = navEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();
    setPill({
      left: itemRect.left - navRect.left,
      width: itemRect.width,
      ready: true,
    });
  }, []);

  useEffect(() => {
    measurePill(displayId);
  }, [displayId, measurePill]);

  useEffect(() => {
    const onResize = () => measurePill(displayId);
    window.addEventListener("resize", onResize, { passive: true });
    let ro: ResizeObserver | undefined;
    if (navRef.current && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onResize);
      ro.observe(navRef.current);
    }
    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [displayId, measurePill]);

  useEffect(() => {
    const sections = [
      { id: "home", nav: "about" },
      { id: "intro", nav: "about" },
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
      let current = "about";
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
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <a
        href="#intro"
        className="visually-hidden fixed top-3 left-3 z-[60] bg-ink px-4 py-2 text-sm font-medium text-canvas"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-18 max-w-[1480px] items-center justify-between px-4 sm:px-8 lg:px-12">
        {/* Block-letter brand mark: SAIF• */}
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

        {/* Prism Tabs refractive capsule */}
        <nav
          ref={navRef}
          aria-label="Primary"
          onMouseLeave={() => setHoveredId(null)}
          className={cn(
            "relative hidden items-center gap-1 rounded-full p-1.5 transition-all duration-300 md:flex",
            onDark ? "liquid-glass-nav-dark" : "liquid-glass-nav"
          )}
        >
          {/* Sliding elastic Prism glass lens with chromatic rim dispersion */}
          <span
            aria-hidden="true"
            className={cn(
              "prism-lens pointer-events-none absolute top-1.5 bottom-1.5 rounded-full",
              onDark ? "prism-lens-dark" : "prism-lens-light"
            )}
            style={{
              opacity: pill.ready ? 1 : 0,
              width: `${pill.width}px`,
              transform: `translate3d(${pill.left}px, 0, 0)`,
            }}
          />

          {NAV_ITEMS.map((item) => {
            const targetId = item.href.slice(1);
            const isActive = activeId === targetId;
            const isInsideLens = displayId === targetId;
            return (
              <a
                key={item.href}
                ref={(el) => {
                  itemRefs.current[targetId] = el;
                }}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                onMouseEnter={() => setHoveredId(targetId)}
                onFocus={() => setHoveredId(targetId)}
                onBlur={() => setHoveredId(null)}
                className={cn(
                  "relative z-10 inline-flex min-h-8 items-center rounded-full px-4 text-[13px] font-medium transition-all duration-300",
                  onDark
                    ? isInsideLens
                      ? "scale-[1.09] font-semibold text-white"
                      : "text-white/65"
                    : isInsideLens
                    ? "scale-[1.09] font-semibold text-ink"
                    : "text-ink/65"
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
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px] md:hidden"
          />
          <nav
            id="mobile-nav-panel"
            aria-label="Mobile"
            className={cn(
              "relative z-50 mx-4 mt-1 rounded-3xl p-4 shadow-2xl md:hidden",
              onDark ? "liquid-glass-nav-dark text-white" : "liquid-glass-nav text-ink"
            )}
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const targetId = item.href.slice(1);
                const isActive = activeId === targetId;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? "location" : undefined}
                      className={cn(
                        "flex min-h-12 items-center justify-between rounded-2xl px-4 text-base font-medium tracking-[-0.02em] transition-colors",
                        isActive
                          ? onDark
                            ? "bg-white/15 font-semibold text-white"
                            : "bg-white/85 font-semibold text-ink shadow-sm"
                          : onDark
                          ? "text-white/80 active:bg-white/10"
                          : "text-ink/80 active:bg-white/60"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
