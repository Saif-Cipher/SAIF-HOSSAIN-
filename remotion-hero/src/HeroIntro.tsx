import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

/**
 * 8-second (240 frames @ 30fps) scroll-scrubbed studio camera-orbit sequence
 * built from 4 consistent photorealistic keyframes derived from Saif Hossain's
 * real uploaded portrait photo:
 *
 *   Beat 1 (0–64)    : Front establishing shot behind the red laptop
 *                      + hand-drawn red curved arrow cue
 *   Beat 2 (48–132)  : Smooth orbital pan/dolly into 55° three-quarter side view
 *   Beat 3 (112–190) : Over-the-shoulder glide behind right shoulder to glowing screen
 *   Beat 4 (172–240) : Close-up straight into the crimson laptop's pure-white screen
 *                      dissolving seamlessly into #FFFFFF for Section 01
 */
const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const HeroIntro: React.FC = () => {
  const frame = useCurrentFrame();

  // Normalized eases
  const easeSmooth = Easing.bezier(0.45, 0, 0.55, 1);
  const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
  const easeIn = Easing.bezier(0.64, 0, 0.78, 0);

  // Layer opacities with generous smooth overlapping orbit blends
  const op1 = interpolate(frame, [46, 76], [1, 0], { ...clamp, easing: easeSmooth });
  const op2In = interpolate(frame, [44, 72], [0, 1], { ...clamp, easing: easeSmooth });
  const op2Out = interpolate(frame, [108, 138], [1, 0], { ...clamp, easing: easeSmooth });
  const op2 = Math.min(op2In, op2Out);

  const op3In = interpolate(frame, [106, 136], [0, 1], { ...clamp, easing: easeSmooth });
  const op3Out = interpolate(frame, [168, 194], [1, 0], { ...clamp, easing: easeSmooth });
  const op3 = Math.min(op3In, op3Out);

  const op4 = interpolate(frame, [166, 192], [0, 1], { ...clamp, easing: easeSmooth });

  // Subtle horizontal & zoom camera-orbit choreography (matched direction left->right->in)
  const k1Scale = interpolate(frame, [0, 76], [1.0, 1.09], { ...clamp, easing: easeSmooth });
  const k1X = interpolate(frame, [0, 76], [0, -34], { ...clamp, easing: easeSmooth });

  const k2Scale = interpolate(frame, [44, 138], [1.02, 1.11], { ...clamp, easing: easeSmooth });
  const k2X = interpolate(frame, [44, 138], [32, -32], { ...clamp, easing: easeSmooth });

  const k3Scale = interpolate(frame, [106, 194], [1.03, 1.24], { ...clamp, easing: easeSmooth });
  const k3X = interpolate(frame, [106, 194], [28, -56], { ...clamp, easing: easeSmooth });
  const k3Y = interpolate(frame, [106, 194], [12, -16], { ...clamp, easing: easeSmooth });

  // Beat 4: Dolly zoom straight through the pure-white display (origin centered on screen!)
  const pushT = interpolate(frame, [166, 232], [0, 1], { ...clamp, easing: easeIn });
  const k4Scale = 1.04 + pushT * 2.25;
  const k4Y = pushT * 46;

  // Delicate optical motion blur peaks strictly at the transition midpoints
  const blur12 = interpolate(frame, [46, 61, 76], [0, 4.5, 0], clamp);
  const blur23 = interpolate(frame, [108, 123, 138], [0, 5.0, 0], clamp);
  const blur34 = interpolate(frame, [168, 181, 194], [0, 3.5, 0], clamp);
  const transitionBlur = Math.max(blur12, blur23, blur34);

  // Subtle hand-drawn red curved arrow on opening shot (echoing reference video)
  const arrowDraw = interpolate(frame, [0, 22], [0, 1], { ...clamp, easing: easeOut });
  const arrowOpacity = interpolate(frame, [32, 50], [1, 0], clamp);

  // Clean white dissolve into Section 01 as camera passes into the screen
  const whiteout = interpolate(frame, [212, 236], [0, 1], { ...clamp, easing: easeSmooth });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EAE9E5",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          filter: transitionBlur > 0.1 ? `blur(${transitionBlur.toFixed(2)}px)` : undefined,
        }}
      >
        {/* SHOT 01: Front establishing shot behind crimson red laptop */}
        {op1 > 0.005 && (
          <AbsoluteFill style={{ opacity: op1 }}>
            <Img
              src={staticFile("kf_01_front.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 45%",
                transform: `translate3d(${k1X}px, 0, 0) scale(${k1Scale})`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* SHOT 02: 55° camera orbit three-quarter side profile */}
        {op2 > 0.005 && (
          <AbsoluteFill style={{ opacity: op2 }}>
            <Img
              src={staticFile("kf_02_orbit55.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 45%",
                transform: `translate3d(${k2X}px, 0, 0) scale(${k2Scale})`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* SHOT 03: Over-the-shoulder glide looking at glowing white screen */}
        {op3 > 0.005 && (
          <AbsoluteFill style={{ opacity: op3 }}>
            <Img
              src={staticFile("kf_03_ots.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 50%",
                transform: `translate3d(${k3X}px, ${k3Y}px, 0) scale(${k3Scale})`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* SHOT 04: Push straight into the crimson laptop's pure-white screen */}
        {op4 > 0.005 && (
          <AbsoluteFill style={{ opacity: op4 }}>
            <Img
              src={staticFile("kf_04_screen.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 46%",
                transformOrigin: "50% 43%",
                transform: `translate3d(0, ${k4Y}px, 0) scale(${k4Scale})`,
              }}
            />
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* Delicate red curved hand-drawn arrow pointing to Saif on Shot 01 */}
      {arrowOpacity > 0.01 && (
        <svg
          width="112"
          height="92"
          viewBox="0 0 112 92"
          fill="none"
          style={{
            position: "absolute",
            top: 120,
            left: 965,
            opacity: arrowOpacity,
            pointerEvents: "none",
          }}
        >
          <path
            d="M100 10 C 76 20, 44 46, 16 76"
            stroke="#E50914"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="135"
            strokeDashoffset={135 * (1 - arrowDraw)}
          />
          <path
            d="M30 75 L 14 78 L 19 62"
            stroke="#E50914"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={arrowDraw > 0.72 ? 1 : 0}
          />
        </svg>
      )}

      {/* Seamless white screen dissolve directly into #intro */}
      <AbsoluteFill
        style={{
          backgroundColor: "#FFFFFF",
          opacity: whiteout,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
