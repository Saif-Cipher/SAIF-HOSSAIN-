"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import {
  siAirtable,
  siAnthropic,
  siCss,
  siElevenlabs,
  siGit,
  siGithub,
  siGooglegemini,
  siGooglesheets,
  siHtml5,
  siJavascript,
  siMake,
  siN8n,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siOllama,
  siOpenai,
  siPydantic,
  siReact,
  siSupabase,
  siTailwindcss,
  siVercel,
  siZapier,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface OrbitNode {
  id: string;
  label: string;
  group: string;
  ring: 1 | 2 | 3;
  angleDeg: number;
  icon: SimpleIcon;
  brandColor?: string;
}

const ORBIT_NODES: OrbitNode[] = [
  // Ring 1 — AI & LLM Core (5 nodes)
  { id: "openai", label: "ChatGPT / API", group: "AI & LLM", ring: 1, angleDeg: -90, icon: siOpenai, brandColor: "#111111" },
  { id: "claude", label: "Claude", group: "AI & LLM", ring: 1, angleDeg: -18, icon: siAnthropic, brandColor: "#D97757" },
  { id: "gemini", label: "Gemini", group: "AI & LLM", ring: 1, angleDeg: 54, icon: siGooglegemini, brandColor: "#4285F4" },
  { id: "ollama", label: "Ollama", group: "AI & LLM", ring: 1, angleDeg: 126, icon: siOllama, brandColor: "#111111" },
  { id: "elevenlabs", label: "ElevenLabs", group: "AI Audio", ring: 1, angleDeg: 198, icon: siElevenlabs, brandColor: "#111111" },

  // Ring 2 — Automation & Data (6 nodes)
  { id: "n8n", label: "n8n", group: "Automation", ring: 2, angleDeg: -60, icon: siN8n, brandColor: "#EA4B71" },
  { id: "make", label: "Make.com", group: "Automation", ring: 2, angleDeg: 0, icon: siMake, brandColor: "#6D00CC" },
  { id: "zapier", label: "Zapier", group: "Automation", ring: 2, angleDeg: 60, icon: siZapier, brandColor: "#FF4F00" },
  { id: "supabase", label: "Supabase", group: "Database", ring: 2, angleDeg: 120, icon: siSupabase, brandColor: "#3ECF8E" },
  { id: "airtable", label: "Airtable", group: "Data", ring: 2, angleDeg: 180, icon: siAirtable, brandColor: "#18BFFF" },
  { id: "notion", label: "Notion", group: "Workspace", ring: 2, angleDeg: 240, icon: siNotion, brandColor: "#111111" },

  // Ring 3 — Web & Cloud Engineering (8 nodes)
  { id: "react", label: "React", group: "Frontend", ring: 3, angleDeg: -90, icon: siReact, brandColor: "#087EA4" },
  { id: "nextjs", label: "Next.js", group: "Framework", ring: 3, angleDeg: -45, icon: siNextdotjs, brandColor: "#111111" },
  { id: "tailwind", label: "Tailwind CSS", group: "Styling", ring: 3, angleDeg: 0, icon: siTailwindcss, brandColor: "#06B6D4" },
  { id: "nodejs", label: "Node.js", group: "Backend", ring: 3, angleDeg: 45, icon: siNodedotjs, brandColor: "#339933" },
  { id: "github", label: "GitHub", group: "Version Control", ring: 3, angleDeg: 90, icon: siGithub, brandColor: "#181717" },
  { id: "vercel", label: "Vercel", group: "Deployment", ring: 3, angleDeg: 135, icon: siVercel, brandColor: "#111111" },
  { id: "javascript", label: "JavaScript", group: "Language", ring: 3, angleDeg: 180, icon: siJavascript, brandColor: "#C8A400" },
  { id: "sheets", label: "Google Sheets", group: "Data", ring: 3, angleDeg: 225, icon: siGooglesheets, brandColor: "#0F9D58" },
];

const EXTRA_TOOLS = [
  { group: "Code & Parsing", items: ["HTML", "CSS", "Git", "Pydantic", "LlamaParse", "Twilio", "Vapi", "Google Workspace"] },
  { group: "AI Video & Creative", items: ["Veo 3", "Nano Banana", "Kling", "Runway", "Midjourney", "Sora", "Pika"] },
  { group: "Post-Production", items: ["Adobe Premiere Pro", "Adobe After Effects", "CapCut", "Filmora", "Canva Pro"] },
];

const EXTRA_ICON_MAP: Record<string, { path: string; fill: string }> = {
  HTML: { path: siHtml5.path, fill: "#E34F26" },
  CSS: { path: siCss.path, fill: "#1572B6" },
  Git: { path: siGit.path, fill: "#F05032" },
  Pydantic: { path: siPydantic.path, fill: "#E92063" },
};

// Normalized SVG coordinate space (640x640 square)
const CENTER = 320;
const RING_RADIUS: Record<1 | 2 | 3, number> = { 1: 112, 2: 196, 3: 274 };

function polar(radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

/**
 * Interactive 3-ring AI Orchestration Orbit inspired by @limck2888/ai-orchestration-orbit:
 *   - Real official brand SVG icons on 3 concentric orbit rings
 *   - Animated wireframe knot center orb toggles Pause / Resume motion
 *   - Selecting any node illuminates its radial dashed connector path in #E50914
 *     and shows a crisp dark pill tooltip directly below it
 *   - Zero invented proficiency ratings or percentages
 */
export function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>("n8n");
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const effectivePaused = paused || prefersReduced || !inView;
  const selectedNode = useMemo(
    () => ORBIT_NODES.find((n) => n.id === selectedId) ?? ORBIT_NODES[5],
    [selectedId]
  );

  // Decorative accent dots sitting smoothly along the orbit rings
  const dots = useMemo(
    () => [
      { r: 274, a: -22 },
      { r: 274, a: 68 },
      { r: 274, a: 158 },
      { r: 274, a: 248 },
      { r: 196, a: -30 },
      { r: 196, a: 90 },
      { r: 196, a: 210 },
      { r: 112, a: 18 },
      { r: 112, a: 162 },
    ],
    []
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative scroll-mt-20 overflow-hidden border-t border-hairline bg-[#faf8f8] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2
              id="skills-heading"
              className="type-display text-ink text-[clamp(2.4rem,1.4rem+3.4vw,4.8rem)]"
            >
              Tools &amp;{" "}
              <span className="type-editorial-serif font-normal text-accent">
                Craft
              </span>
            </h2>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.65] text-muted">
              Tap or click any node to inspect its connection across AI models,
              automation workflows, and web engineering. Tap the center orb to
              pause or resume motion.
            </p>
          </div>

          {/* Active tool readout chip */}
          <div className="flex items-center gap-3 rounded-full border border-hairline bg-canvas px-4 py-2 shadow-sm">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill={selectedNode.brandColor ?? "#111111"}
              className="h-4 w-4 shrink-0"
            >
              <path d={selectedNode.icon.path} />
            </svg>
            <span className="text-sm font-semibold text-ink">
              {selectedNode.label}
            </span>
            <span className="h-3 w-px bg-hairline" aria-hidden="true" />
            <span className="type-index text-[10px] text-accent">
              {selectedNode.group}
            </span>
          </div>
        </div>

        {/* 3-ring concentric Orbit stage — fluidly scaled with CSS container query units */}
        <div
          className="relative mx-auto mt-12 aspect-square w-full max-w-[min(680px,92vw)] select-none sm:mt-16"
          style={{ containerType: "inline-size" }}
        >
          {/* Static orbit track rings + glowing accent dots + dashed radial connectors */}
          <svg
            viewBox="0 0 640 640"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {[112, 196, 274].map((r) => (
              <circle
                key={r}
                cx={CENTER}
                cy={CENTER}
                r={r}
                fill="none"
                stroke="rgba(229, 9, 20, 0.16)"
                strokeWidth="1.2"
              />
            ))}

            {/* Base radial guides */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
              const p = polar(274, a);
              return (
                <line
                  key={a}
                  x1={CENTER}
                  y1={CENTER}
                  x2={p.x}
                  y2={p.y}
                  stroke="rgba(17, 17, 17, 0.06)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
              );
            })}

            {/* Small glowing orbital accent beads */}
            {dots.map((d, i) => {
              const p = polar(d.r, d.a);
              return (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r="6" fill="rgba(229, 9, 20, 0.14)" />
                  <circle cx={p.x} cy={p.y} r="2.6" fill="#E50914" />
                </g>
              );
            })}
          </svg>

          {/* Orbiting ring layers with real app icons (counter-rotating, pausable) */}
          {([1, 2, 3] as const).map((ringNum) => {
            const nodes = ORBIT_NODES.filter((n) => n.ring === ringNum);
            const rPct = (RING_RADIUS[ringNum] / 640) * 100;
            const ringAnim =
              ringNum === 1
                ? "orbit-cw-slow"
                : ringNum === 2
                ? "orbit-ccw-med"
                : "orbit-cw-long";
            const counterAnim =
              ringNum === 1
                ? "orbit-ccw-slow"
                : ringNum === 2
                ? "orbit-cw-med"
                : "orbit-ccw-long";

            return (
              <div
                key={ringNum}
                className={cn(
                  "pointer-events-none absolute inset-0",
                  !effectivePaused && ringAnim
                )}
                style={{
                  animationPlayState: effectivePaused ? "paused" : "running",
                }}
              >
                {/* Highlighted dashed path straight to selected node (moves cleanly with its ring!) */}
                {nodes.map((node) => {
                  const isSelected = node.id === selectedId;
                  const rad = (node.angleDeg * Math.PI) / 180;
                  const xPct = 50 + rPct * Math.cos(rad);
                  const yPct = 50 + rPct * Math.sin(rad);

                  return (
                    <div key={node.id} className="pointer-events-none">
                      {isSelected && (
                        <svg
                          viewBox="0 0 640 640"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                          aria-hidden="true"
                        >
                          <line
                            x1={CENTER}
                            y1={CENTER}
                            x2={polar(RING_RADIUS[ringNum], node.angleDeg).x}
                            y2={polar(RING_RADIUS[ringNum], node.angleDeg).y}
                            stroke="#E50914"
                            strokeWidth="2"
                            strokeDasharray="6 6"
                          />
                        </svg>
                      )}

                      <div
                        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                        style={{
                          left: `${xPct}%`,
                          top: `${yPct}%`,
                          zIndex: isSelected ? 30 : 10,
                        }}
                      >
                        {/* Counter-rotate wrapper keeps every icon & tooltip upright */}
                        <div
                          className={cn(
                            "pointer-events-none",
                            !effectivePaused && counterAnim
                          )}
                          style={{
                            animationPlayState: effectivePaused ? "paused" : "running",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedId(node.id)}
                            onMouseEnter={() => setSelectedId(node.id)}
                            aria-label={`${node.label} — ${node.group}`}
                            aria-pressed={isSelected}
                            className={cn(
                              "pointer-events-auto relative flex items-center justify-center rounded-full border bg-canvas shadow-[0_6px_20px_rgba(17,17,17,0.08)] transition-all duration-200 after:absolute after:inset-[-7px] after:content-['']",
                              isSelected
                                ? "scale-115 border-accent ring-4 ring-accent/15 shadow-[0_10px_28px_rgba(229,9,20,0.2)]"
                                : "border-ink/10 hover:scale-105 hover:border-accent/60 active:scale-95"
                            )}
                            style={{
                              width: "clamp(28px, 8.2cqi, 54px)",
                              height: "clamp(28px, 8.2cqi, 54px)",
                            }}
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              fill={node.brandColor ?? "#111111"}
                              style={{
                                width: "clamp(13px, 3.6cqi, 22px)",
                                height: "clamp(13px, 3.6cqi, 22px)",
                              }}
                            >
                              <path d={node.icon.path} />
                            </svg>
                          </button>

                          {isSelected && (
                            <span
                              role="status"
                              className="pointer-events-none absolute top-[calc(100%+6px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[clamp(9.5px,1.8cqi,11.5px)] font-semibold tracking-[0.01em] text-white shadow-lg"
                            >
                              {node.label}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Center animated wireframe sphere orb (Pause / Resume motion toggle) */}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={effectivePaused ? "Resume orbit motion" : "Pause orbit motion"}
            className="group absolute left-1/2 top-1/2 z-40 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent/20 bg-canvas shadow-[0_14px_40px_rgba(229,9,20,0.14)] transition-transform hover:scale-105 active:scale-95"
            style={{
              width: "clamp(62px, 18.5cqi, 114px)",
              height: "clamp(62px, 18.5cqi, 114px)",
            }}
          >
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className={cn(
                "text-accent transition-opacity group-hover:opacity-25",
                !effectivePaused && "orbit-cw-slow"
              )}
              style={{
                width: "clamp(42px, 12.5cqi, 80px)",
                height: "clamp(42px, 12.5cqi, 80px)",
              }}
            >
              <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
              <ellipse cx="50" cy="50" rx="36" ry="14" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
              <ellipse cx="50" cy="50" rx="36" ry="14" transform="rotate(60 50 50)" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
              <ellipse cx="50" cy="50" rx="36" ry="14" transform="rotate(120 50 50)" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
              <circle cx="50" cy="50" r="18" fill="none" stroke="#111111" strokeWidth="1" opacity="0.22" />
            </svg>
            <span className="pointer-events-none absolute flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
              {effectivePaused ? (
                <Play className="h-5 w-5 fill-accent text-accent" aria-hidden="true" />
              ) : (
                <Pause className="h-5 w-5 fill-accent text-accent" aria-hidden="true" />
              )}
            </span>
          </button>
        </div>

        {/* Clean verified index for non-SVG tools & creative software */}
        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-hairline pt-12 md:grid-cols-3">
          {EXTRA_TOOLS.map((bucket) => (
            <div key={bucket.group}>
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-ink">
                {bucket.group}
              </h3>
              <ul className="mt-3.5 flex flex-wrap gap-2">
                {bucket.items.map((item) => {
                  const badgeIcon = EXTRA_ICON_MAP[item];
                  return (
                    <li
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink"
                    >
                      {badgeIcon && (
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill={badgeIcon.fill} className="h-3.5 w-3.5">
                          <path d={badgeIcon.path} />
                        </svg>
                      )}
                      <span>{item}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
