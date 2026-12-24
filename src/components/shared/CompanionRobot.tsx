"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const TYPEWRITER_LINES = ["SAIF", "AI BOT", "N8N", "HELLO"] as const;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/**
 * Compact interactive Companion Robot inspired by @clevision/components/companion-robot:
 *   - Exact matte off-white head & rounded torso, dark metal neck/joints, glossy black visor
 *     with warm amber-orange pill LED eyes & dash mouth, glowing chest LED bar,
 *     articulated waving arm, and twin rolling wheels with 5-spoke hubs
 *   - Runs playfully across safe viewport boundaries on scroll, cursor movement, clicks, and taps
 *   - Compact size (`60–74px`) built cleanly for both mobile touchscreens and desktop
 *   - Tap/click or hover lifts the glossy visor upward into translucent glass to reveal
 *     a dark inner OLED screen typing out live words; supports pointer dragging + arrow keys
 */
export function CompanionRobot() {
  const prefersReduced = useReducedMotion();

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const wheelLeftRef = useRef<SVGGElement | null>(null);
  const wheelRightRef = useRef<SVGGElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const armLeftRef = useRef<SVGGElement | null>(null);
  const bodyGroupRef = useRef<SVGGElement | null>(null);

  const [ready, setReady] = useState(false);
  const [visorOpen, setVisorOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [robotWidth, setRobotWidth] = useState(70);

  // Physics state stored in ref for zero-lag 60fps updates
  const phys = useRef({
    x: 24,
    y: 420,
    vx: 0,
    vy: 0,
    targetX: 24,
    targetY: 420,
    wheelAngle: 0,
    headAngle: -10,
    targetHead: -10,
    lean: 0,
    bounce: 0,
    waveTimer: 0,
    manualDrag: false,
    dragOffsetX: 0,
    dragOffsetY: 0,
    dragStartX: 0,
    dragStartY: 0,
    movedDuringPointer: false,
    lastScrollY: 0,
    roamSide: 1,
  });

  const getBounds = useCallback((size: number) => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1024;
    const h = typeof window !== "undefined" ? window.innerHeight : 768;
    const padX = 12;
    const topSafe = 82;
    const bottomSafe = 14;
    return {
      minX: padX,
      maxX: Math.max(padX, w - size - padX),
      minY: topSafe,
      maxY: Math.max(topSafe, h - size * 1.25 - bottomSafe),
      w,
      h,
    };
  }, []);

  // Size compactly based on viewport & scale position proportionally on resize
  const prevWidthRef = useRef<number>(typeof window !== "undefined" ? window.innerWidth : 1024);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateBounds = () => {
      const vw = window.innerWidth;
      const nextSize = vw < 640 ? 58 : vw < 1024 ? 64 : 72;
      setRobotWidth(nextSize);
      const b = getBounds(nextSize);
      const prevW = Math.max(1, prevWidthRef.current);
      if (Math.abs(vw - prevW) > 20) {
        const ratio = clamp(phys.current.x / prevW, 0, 1);
        phys.current.x = clamp(ratio * b.maxX, b.minX, b.maxX);
        phys.current.targetX = clamp(ratio * b.maxX, b.minX, b.maxX);
        prevWidthRef.current = vw;
      } else {
        phys.current.x = clamp(phys.current.x, b.minX, b.maxX);
        phys.current.targetX = clamp(phys.current.targetX, b.minX, b.maxX);
      }
      phys.current.y = clamp(phys.current.y, b.minY, b.maxY);
      phys.current.targetY = clamp(phys.current.targetY, b.minY, b.maxY);
    };

    const initVw = window.innerWidth;
    const initSize = initVw < 640 ? 58 : initVw < 1024 ? 64 : 72;
    const initB = getBounds(initSize);
    phys.current.x = initB.maxX - 8;
    phys.current.y = initB.maxY - 6;
    phys.current.targetX = initB.maxX - 8;
    phys.current.targetY = initB.maxY - 6;
    phys.current.lastScrollY = window.scrollY;

    updateBounds();
    setReady(true);

    window.addEventListener("resize", updateBounds, { passive: true });
    return () => window.removeEventListener("resize", updateBounds);
  }, [getBounds]);

  // Periodic natural blink (~4.8s)
  useEffect(() => {
    if (prefersReduced) return;
    let blinkTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 140);
    }, 4800);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, [prefersReduced]);

  // Typewriter text when visor opens
  useEffect(() => {
    if (!visorOpen) {
      setTypedText("");
      return;
    }
    const word = TYPEWRITER_LINES[lineIdx % TYPEWRITER_LINES.length];
    if (prefersReduced) {
      setTypedText(word);
      return;
    }
    let idx = 0;
    setTypedText("");
    const t = window.setInterval(() => {
      idx += 1;
      setTypedText(word.slice(0, idx));
      if (idx >= word.length) window.clearInterval(t);
    }, 78);
    return () => window.clearInterval(t);
  }, [visorOpen, lineIdx, prefersReduced]);

  // Reactive locomotion: cursor move, page scroll, and anywhere click/tap
  useEffect(() => {
    if (!ready) return;
    let rafId = 0;
    let idleTick = 0;

    const onMouseMove = (e: MouseEvent) => {
      if (prefersReduced || phys.current.manualDrag) return;
      const centerX = phys.current.x + robotWidth / 2;
      const dx = e.clientX - centerX;
      phys.current.targetHead = clamp((dx / Math.max(240, window.innerWidth * 0.4)) * 18, -22, 22);

      // Gentle playful scurry along bottom corridor when cursor sweeps across halves
      const b = getBounds(robotWidth);
      if (Math.abs(dx) > Math.max(180, b.w * 0.28)) {
        const offsetSide = dx > 0 ? -74 : 74;
        phys.current.targetX = clamp(e.clientX + offsetSide - robotWidth / 2, b.minX, b.maxX);
        phys.current.targetY = clamp(
          Math.max(b.maxY - 90, e.clientY + 46),
          b.minY,
          b.maxY
        );
      }
    };

    const onScroll = () => {
      const sy = window.scrollY;
      const dy = sy - phys.current.lastScrollY;
      phys.current.lastScrollY = sy;
      if (prefersReduced || phys.current.manualDrag || Math.abs(dy) < 1) return;

      const b = getBounds(robotWidth);
      // Roll back and forth energetically along lower band proportional to scroll progress
      const maxDoc = Math.max(1, document.documentElement.scrollHeight - b.h);
      const progress = clamp(sy / maxDoc, 0, 1);
      const wave = 0.5 + 0.44 * Math.sin(progress * Math.PI * 5.2);
      phys.current.targetX = clamp(b.minX + wave * (b.maxX - b.minX), b.minX, b.maxX);
      phys.current.targetY = clamp(
        b.maxY - 8 - Math.abs(Math.cos(progress * Math.PI * 4)) * 52,
        b.minY,
        b.maxY
      );
      phys.current.targetHead = clamp(dy * 0.35, -18, 18);
      phys.current.bounce = Math.min(7, Math.abs(dy) * 0.14);
      phys.current.waveTimer = Math.max(phys.current.waveTimer, 22);
    };

    const onGlobalPointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-companion-robot]")) return;

      const b = getBounds(robotWidth);
      // Run briskly to a clear spot beside the click/tap without obstructing the tapped target
      const goLeft = e.clientX > b.w * 0.5;
      const offsetX = goLeft ? -robotWidth - 28 : 34;
      const nextX = clamp(e.clientX + offsetX, b.minX, b.maxX);
      const nextY = clamp(
        e.clientY > b.maxY - 60 ? e.clientY - robotWidth * 1.1 : e.clientY + 26,
        b.minY,
        b.maxY
      );
      phys.current.targetX = nextX;
      phys.current.targetY = nextY;
      phys.current.targetHead = clamp((e.clientX - nextX) * 0.12, -20, 20);
      phys.current.bounce = 8;
      phys.current.waveTimer = 42;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onGlobalPointerDown, { passive: true });

    const loop = () => {
      rafId = 0;
      if (document.visibilityState === "hidden") return;
      const p = phys.current;
      idleTick += 1;

      if (!prefersReduced && !p.manualDrag) {
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        p.vx = p.vx * 0.78 + dx * 0.085;
        p.vy = p.vy * 0.78 + dy * 0.085;
        p.x += p.vx;
        p.y += p.vy;

        // Subtle periodic curious wander if mostly still on mobile/desktop
        if (idleTick % 340 === 0 && Math.hypot(p.vx, p.vy) < 0.25) {
          const b = getBounds(robotWidth);
          p.roamSide *= -1;
          p.targetX = clamp(
            p.x + p.roamSide * Math.min(110, (b.maxX - b.minX) * 0.35),
            b.minX,
            b.maxX
          );
          p.waveTimer = 40;
        }
      }

      const speed = Math.hypot(p.vx, p.vy);
      p.wheelAngle += p.vx * 3.8;
      const targetLean = prefersReduced ? 0 : clamp(p.vx * 1.25, -10, 10);
      p.lean += (targetLean - p.lean) * 0.18;
      p.headAngle += (p.targetHead - p.headAngle) * 0.14;
      p.bounce *= 0.85;
      if (p.waveTimer > 0) p.waveTimer -= 1;

      const idleBreath = prefersReduced ? 0 : Math.sin(idleTick * 0.055) * 1.4;
      const hop = prefersReduced ? 0 : Math.abs(Math.sin(idleTick * 0.24)) * Math.min(4, speed * 0.45) + p.bounce;

      if (wrapRef.current) {
        wrapRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y - hop).toFixed(1)}px, 0)`;
      }
      if (bodyGroupRef.current) {
        bodyGroupRef.current.style.transform = `rotate(${p.lean.toFixed(2)}deg) translateY(${idleBreath.toFixed(2)}px)`;
        bodyGroupRef.current.style.transformOrigin = "60px 118px";
      }
      if (headGroupRef.current) {
        headGroupRef.current.style.transform = `rotate(${(p.headAngle * 0.28).toFixed(2)}deg) translateX(${(p.headAngle * 0.12).toFixed(2)}px)`;
        headGroupRef.current.style.transformOrigin = "60px 58px";
      }
      if (wheelLeftRef.current) {
        wheelLeftRef.current.style.transform = `rotate(${p.wheelAngle.toFixed(1)}deg)`;
        wheelLeftRef.current.style.transformOrigin = "32px 118px";
      }
      if (wheelRightRef.current) {
        wheelRightRef.current.style.transform = `rotate(${p.wheelAngle.toFixed(1)}deg)`;
        wheelRightRef.current.style.transformOrigin = "88px 118px";
      }
      if (armLeftRef.current) {
        const waveDeg =
          p.waveTimer > 0 && !prefersReduced
            ? -36 + Math.sin(idleTick * 0.34) * 16
            : Math.sin(idleTick * 0.04) * 4;
        armLeftRef.current.style.transform = `rotate(${waveDeg.toFixed(2)}deg)`;
        armLeftRef.current.style.transformOrigin = "84px 77px";
      }

      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!rafId && document.visibilityState === "visible") {
        rafId = window.requestAnimationFrame(loop);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        startLoop();
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    startLoop();

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onGlobalPointerDown);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ready, robotWidth, prefersReduced, getBounds]);

  // Escape closes pinned visor
  useEffect(() => {
    if (!pinnedOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinnedOpen(false);
        setVisorOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pinnedOpen]);

  const handleToggleVisor = () => {
    setPinnedOpen((prev) => {
      const next = !prev;
      setVisorOpen(next);
      if (next) setLineIdx((i) => (i + 1) % TYPEWRITER_LINES.length);
      phys.current.waveTimer = 55;
      return next;
    });
  };

  if (!ready) return null;

  const isVisorLifted = visorOpen || pinnedOpen;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-live="polite"
    >
      <div
        ref={wrapRef}
        data-companion-robot
        role="button"
        tabIndex={0}
        aria-pressed={pinnedOpen}
        aria-label={`Companion robot${isVisorLifted ? `, screen shows ${TYPEWRITER_LINES[lineIdx % TYPEWRITER_LINES.length]}` : ""}. Tap to lift visor, drag or use arrow keys to move.`}
        onMouseEnter={() => {
          if (!pinnedOpen) setVisorOpen(true);
        }}
        onMouseLeave={() => {
          if (!pinnedOpen) setVisorOpen(false);
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          e.stopPropagation();
          const p = phys.current;
          p.manualDrag = true;
          p.dragOffsetX = e.clientX - p.x;
          p.dragOffsetY = e.clientY - p.y;
          p.dragStartX = e.clientX;
          p.dragStartY = e.clientY;
          p.movedDuringPointer = false;
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const p = phys.current;
          if (!p.manualDrag) return;
          if (Math.hypot(e.clientX - p.dragStartX, e.clientY - p.dragStartY) > 5) {
            p.movedDuringPointer = true;
          }
          const b = getBounds(robotWidth);
          const nx = clamp(e.clientX - p.dragOffsetX, b.minX, b.maxX);
          const ny = clamp(e.clientY - p.dragOffsetY, b.minY, b.maxY);
          p.vx = nx - p.x;
          p.vy = ny - p.y;
          p.x = nx;
          p.y = ny;
          p.targetX = nx;
          p.targetY = ny;
        }}
        onPointerUp={(e) => {
          const p = phys.current;
          p.manualDrag = false;
          setDragging(false);
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          if (!p.movedDuringPointer) {
            handleToggleVisor();
          }
        }}
        onLostPointerCapture={() => {
          phys.current.manualDrag = false;
          setDragging(false);
        }}
        onKeyDown={(e) => {
          const b = getBounds(robotWidth);
          const step = 18;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleToggleVisor();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            phys.current.targetX = clamp(phys.current.targetX - step, b.minX, b.maxX);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            phys.current.targetX = clamp(phys.current.targetX + step, b.minX, b.maxX);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            phys.current.targetY = clamp(phys.current.targetY - step, b.minY, b.maxY);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            phys.current.targetY = clamp(phys.current.targetY + step, b.minY, b.maxY);
          }
        }}
        className={cn(
          "pointer-events-auto fixed left-0 top-0 select-none rounded-2xl focus-visible:outline-accent",
          dragging ? "cursor-grabbing" : "cursor-grab"
        )}
        style={{
          width: `${robotWidth}px`,
          height: `${Math.round(robotWidth * 1.25)}px`,
          touchAction: "none",
          WebkitUserSelect: "none",
          userSelect: "none",
          filter: "drop-shadow(0 8px 16px rgba(14,14,14,0.18))",
        }}
      >
        <svg viewBox="0 0 120 150" className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="cr-shell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#f3f3ef" />
              <stop offset="100%" stopColor="#dcdcd6" />
            </linearGradient>
            <linearGradient id="cr-visor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#16171a" />
              <stop offset="55%" stopColor="#070709" />
              <stop offset="100%" stopColor="#1d1e22" />
            </linearGradient>
            <radialGradient id="cr-chest-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff8a1f" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ff8a1f" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft floor shadow */}
          <ellipse cx="60" cy="140" rx="34" ry="5.5" fill="rgba(0,0,0,0.22)" />

          <g ref={bodyGroupRef}>
            {/* Horizontal wheel axle */}
            <rect x="30" y="114" width="60" height="8" rx="4" fill="#232428" />

            {/* Left Tire & 5-spoke Hub */}
            <ellipse cx="30" cy="118" rx="9.5" ry="20.5" fill="#151516" />
            <ellipse cx="32" cy="118" rx="6.5" ry="15" fill="none" stroke="#ff8a1f" strokeWidth="1.8" />
            <ellipse cx="32" cy="118" rx="5.2" ry="12.5" fill="#f3f3ef" />
            <g ref={wheelLeftRef}>
              <circle cx="32" cy="118" r="2.2" fill="#2b2c30" />
              <line x1="32" y1="109" x2="32" y2="127" stroke="#2b2c30" strokeWidth="1.4" />
              <line x1="27" y1="114" x2="37" y2="122" stroke="#2b2c30" strokeWidth="1.4" />
              <line x1="27" y1="122" x2="37" y2="114" stroke="#2b2c30" strokeWidth="1.4" />
            </g>

            {/* Right Tire & 5-spoke Hub */}
            <ellipse cx="90" cy="118" rx="9.5" ry="20.5" fill="#151516" />
            <ellipse cx="88" cy="118" rx="6.5" ry="15" fill="none" stroke="#ff8a1f" strokeWidth="1.8" />
            <ellipse cx="88" cy="118" rx="5.2" ry="12.5" fill="#f3f3ef" />
            <g ref={wheelRightRef}>
              <circle cx="88" cy="118" r="2.2" fill="#2b2c30" />
              <line x1="88" y1="109" x2="88" y2="127" stroke="#2b2c30" strokeWidth="1.4" />
              <line x1="83" y1="114" x2="93" y2="122" stroke="#2b2c30" strokeWidth="1.4" />
              <line x1="83" y1="122" x2="93" y2="114" stroke="#2b2c30" strokeWidth="1.4" />
            </g>

            {/* Right Arm (short articulated with dark joint) */}
            <g>
              <circle cx="37" cy="77" r="4.5" fill="#2b2c30" />
              <path
                d="M35 79 L27 94"
                stroke="#f3f3ef"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle cx="27" cy="95" r="2.8" fill="#2b2c30" />
              <path d="M26 97 L24 102 M28 97 L29 102" stroke="#151516" strokeWidth="1.8" strokeLinecap="round" />
            </g>

            {/* Left Arm (animated wave) */}
            <g ref={armLeftRef}>
              <circle cx="83" cy="77" r="4.5" fill="#2b2c30" />
              <path
                d="M85 79 L95 92"
                stroke="#f3f3ef"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle cx="95" cy="93" r="2.8" fill="#2b2c30" />
              <path d="M95 95 L97 100 M93 95 L92 100" stroke="#151516" strokeWidth="1.8" strokeLinecap="round" />
            </g>

            {/* Torso */}
            <rect
              x="36"
              y="69"
              width="48"
              height="49"
              rx="14"
              fill="url(#cr-shell)"
              stroke="rgba(17,17,17,0.08)"
              strokeWidth="1"
            />
            {/* Chest seam + glowing LED bar */}
            <line x1="38" y1="99" x2="82" y2="99" stroke="rgba(17,17,17,0.16)" strokeWidth="1" />
            <circle cx="60" cy="83" r="14" fill="url(#cr-chest-glow)" />
            <rect
              x="53"
              y="81.5"
              width="14"
              height="2.8"
              rx="1.4"
              fill="#ff8a1f"
              className="robot-chest-pulse"
            />

            {/* Neck joint + side wire loop */}
            <path
              d="M68 61 Q76 64 69 70"
              fill="none"
              stroke="#1f2024"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <rect x="52" y="59" width="16" height="11" rx="3" fill="#2b2c30" />

            {/* Articulated Head */}
            <g ref={headGroupRef}>
              {/* Ear Pods */}
              <ellipse cx="22.5" cy="40" rx="4.5" ry="11" fill="#151516" />
              <ellipse cx="23.5" cy="40" rx="2.8" ry="7.5" fill="none" stroke="#ff8a1f" strokeWidth="1.5" />
              <ellipse cx="97.5" cy="40" rx="4.5" ry="11" fill="#151516" />
              <ellipse cx="96.5" cy="40" rx="2.8" ry="7.5" fill="none" stroke="#ff8a1f" strokeWidth="1.5" />

              {/* Head Bezel */}
              <rect
                x="23"
                y="18"
                width="74"
                height="43"
                rx="11"
                fill="url(#cr-shell)"
                stroke="rgba(17,17,17,0.1)"
                strokeWidth="1"
              />

              {/* Inner Dark OLED Reveal Screen (visible when visor lifts!) */}
              <rect x="28" y="22.5" width="64" height="34" rx="7" fill="#050506" />
              {isVisorLifted && (
                <g>
                  {/* Mini orange robot-face glyph */}
                  <rect
                    x="33"
                    y="32"
                    width="14"
                    height="14"
                    rx="4"
                    fill="none"
                    stroke="#ff8a1f"
                    strokeWidth="1.6"
                  />
                  <rect x="37.2" y="36" width="1.8" height="4.2" rx="0.9" fill="#ff8a1f" />
                  <rect x="41" y="36" width="1.8" height="4.2" rx="0.9" fill="#ff8a1f" />
                  <line x1="38" y1="42.5" x2="42" y2="42.5" stroke="#ff8a1f" strokeWidth="1.2" />

                  <text
                    x="51"
                    y="42.5"
                    fill="#ff8a1f"
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="var(--font-sans)"
                    letterSpacing="-0.02em"
                  >
                    {typedText}
                    <tspan fill="#ffffff" opacity="0.85">|</tspan>
                  </text>
                </g>
              )}

              {/* Sliding Glossy Visor Face */}
              <g
                style={{
                  transform: isVisorLifted ? "translateY(-35px)" : "translateY(0px)",
                  transition: prefersReduced
                    ? "opacity 0.2s ease"
                    : "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <rect
                  x="27.5"
                  y="22"
                  width="65"
                  height="35"
                  rx="7.5"
                  fill={isVisorLifted ? "rgba(118, 122, 130, 0.78)" : "url(#cr-visor)"}
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="0.8"
                />
                {/* Glass highlight diagonal */}
                {!isVisorLifted && (
                  <polygon
                    points="64,22 92.5,22 92.5,52 76,57"
                    fill="rgba(255,255,255,0.06)"
                  />
                )}
                {/* Glowing Amber-Orange LED Eyes */}
                <rect
                  x="48"
                  y={blinking ? 38 : 31.5}
                  width="4.8"
                  height={blinking ? 2.2 : 11.5}
                  rx="2.4"
                  fill="#ff8a1f"
                />
                <rect
                  x="67.2"
                  y={blinking ? 38 : 31.5}
                  width="4.8"
                  height={blinking ? 2.2 : 11.5}
                  rx="2.4"
                  fill="#ff8a1f"
                />
                {/* 3-Dash Mouth */}
                <rect x="54.5" y="48.5" width="2.6" height="1.5" rx="0.7" fill="#ff8a1f" />
                <rect x="58.7" y="48.5" width="2.6" height="1.5" rx="0.7" fill="#ff8a1f" />
                <rect x="62.9" y="48.5" width="2.6" height="1.5" rx="0.7" fill="#ff8a1f" />
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
