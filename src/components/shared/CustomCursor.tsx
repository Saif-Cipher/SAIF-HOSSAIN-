"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Optical Liquid Glass Lens cursor inspired by @cycloto/liquid-glass-cursor:
 *   - Generates a smooth convex radial displacement map once on an offscreen canvas
 *   - Uses Chromium SVG feDisplacementMap refraction via backdrop-filter (with
 *     graceful frosted-glass fallback on Safari/Firefox)
 *   - Subtle prismatic RGB chromatic rim fringes & specular inner highlight
 *   - Velocity-driven liquid droplet stretch & rotation on fast sweeps
 *   - Full click passthrough (`pointer-events: none`, native cursor preserved)
 */
const LENS_SIZE = 104;

function buildDisplacementMap(size: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - cx) / radius;
      const dy = (y - cy) / radius;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;

      if (dist >= 1) {
        data[idx] = 128;
        data[idx + 1] = 128;
        data[idx + 2] = 128;
        data[idx + 3] = 255;
        continue;
      }

      // Gentle center magnification + stronger radial bend near outer rim
      const edgeFactor = Math.pow(dist, 2.4);
      const strength = 0.28 + edgeFactor * 0.72;
      const nx = (dx / (dist || 1)) * edgeFactor * strength;
      const ny = (dy / (dist || 1)) * edgeFactor * strength;

      data[idx] = Math.round(Math.max(0, Math.min(255, 128 + nx * 127)));
      data[idx + 1] = Math.round(Math.max(0, Math.min(255, 128 + ny * 127)));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function CustomCursor() {
  const lensRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [mapUrl, setMapUrl] = useState<string>("");
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [prefersReduced]);

  useEffect(() => {
    if (!enabled) return;
    setMapUrl(buildDisplacementMap(128));
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -200;
    let mouseY = -200;
    let lensX = -200;
    let lensY = -200;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);
      const target = e.target as HTMLElement | null;
      setHovering(Boolean(target?.closest("a, button, summary, [role='button']")));
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      const dx = mouseX - lensX;
      const dy = mouseY - lensY;
      lensX += dx * 0.22;
      lensY += dy * 0.22;

      const speed = Math.min(34, Math.hypot(dx, dy));
      const stretch = 1 + speed * 0.011;
      const squash = 1 / Math.sqrt(stretch);
      const angle = speed > 0.6 ? Math.atan2(dy, dx) : 0;
      const baseScale = hovering ? 1.12 : 1;

      if (lensRef.current) {
        lensRef.current.style.transform = `translate3d(${lensX}px, ${lensY}px, 0) translate(-50%, -50%) rotate(${angle}rad) scale(${
          stretch * baseScale
        }, ${squash * baseScale})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, hovering]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95]">
      {/* Hidden SVG filter for optical radial lens refraction (Chromium/Edge/Chrome) */}
      {mapUrl && (
        <svg className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <defs>
            <filter id="liquid-glass-lens" x="-20%" y="-20%" width="140%" height="140%">
              <feImage
                href={mapUrl}
                result="dispMap"
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="26"
                xChannelSelector="R"
                yChannelSelector="G"
                result="refracted"
              />
              {/* Subtle chromatic RGB rim shift */}
              <feOffset in="refracted" dx="-1.4" dy="0" result="rShift" />
              <feOffset in="refracted" dx="1.4" dy="0" result="bShift" />
              <feColorMatrix
                in="rShift"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="redOnly"
              />
              <feColorMatrix
                in="refracted"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="greenOnly"
              />
              <feColorMatrix
                in="bShift"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="blueOnly"
              />
              <feBlend in="redOnly" in2="greenOnly" mode="screen" result="rg" />
              <feBlend in="rg" in2="blueOnly" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}

      <div
        ref={lensRef}
        className="liquid-glass-cursor fixed left-0 top-0 rounded-full transition-[opacity,border-color] duration-200"
        style={{
          width: LENS_SIZE,
          height: LENS_SIZE,
          opacity: visible ? 1 : 0,
          transform: "translate3d(-200px, -200px, 0)",
        }}
      >
        {/* Subtle curved top-left glass specular shine */}
        <span className="liquid-glass-shine pointer-events-none absolute inset-0 rounded-full" />
        {/* Whisper rainbow chromatic edge ring */}
        <span className="liquid-glass-rainbow pointer-events-none absolute inset-0 rounded-full" />
      </div>
    </div>
  );
}
