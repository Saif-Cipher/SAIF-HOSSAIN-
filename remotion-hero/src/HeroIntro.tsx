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
 * 6-second (180 frames @ 30fps) scroll-scrubbed cinematic hero sequence
 * built strictly from Saif Hossain's real portrait photo (zero AI face generation).
 *
 * Beat breakdown (designed to scrub forward & backward smoothly):
 *   0–42   (0.0s–1.4s): Clean off-white studio establish, centered portrait frame,
 *                        red hand-drawn curved arrow, subtle parallax depth.
 *   42–114 (1.4s–3.8s): Smooth 3D orbital tilt + camera dolly push-in, floating
 *                        minimal crimson studio laptop-deck silhouette enters below.
 *   114–156 (3.8s–5.2s): Camera pushes smoothly into the clean white screen portal.
 *   156–180 (5.2s–6.0s): Pure white #FFFFFF seamless dissolve matching Section 01.
 */
export const HeroIntro: React.FC = () => {
  const frame = useCurrentFrame();

  // Camera progress curves
  const establishProgress = interpolate(frame, [0, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const orbitProgress = interpolate(frame, [30, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });

  const pushProgress = interpolate(frame, [104, 162], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.76, 0, 0.24, 1),
  });

  const whiteoutOpacity = interpolate(frame, [142, 174], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });

  // Portrait frame 3D dolly + gentle orbit (stays razor crisp, never distorts face)
  const portraitScale =
    1 + establishProgress * 0.025 + orbitProgress * 0.06 - pushProgress * 0.14;
  const portraitTranslateX = interpolate(orbitProgress, [0, 0.55, 1], [0, -18, 0]);
  const portraitTranslateY =
    interpolate(establishProgress, [0, 1], [10, 0]) -
    orbitProgress * 18 -
    pushProgress * 70;
  const portraitRotateY = interpolate(orbitProgress, [0, 0.5, 1], [0, -5.5, 0]);
  const portraitRotateX = interpolate(orbitProgress, [0, 0.5, 1], [0, 2.2, 0]);
  const portraitOpacity = interpolate(frame, [120, 152], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Soft image inner parallax zoom
  const innerPhotoScale = 1.04 + orbitProgress * 0.08 + pushProgress * 0.05;

  // Crimson editorial offset frame drifting out behind portrait
  const redFrameX = interpolate(orbitProgress, [0, 1], [14, 30]);
  const redFrameY = interpolate(orbitProgress, [0, 1], [14, -10]);
  const redFrameRotate = interpolate(orbitProgress, [0, 1], [1.2, 4.5]);
  const redFrameOpacity = interpolate(frame, [112, 142], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Hand-drawn red arrow gently fades in and out
  const arrowDraw = interpolate(frame, [0, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const arrowOpacity = interpolate(frame, [62, 92], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Minimal studio laptop/screen portal emerging cleanly from below desk (zero ghost transparency)
  const laptopEnter = interpolate(frame, [62, 114], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const laptopScale = 0.86 + laptopEnter * 0.16 + pushProgress * 3.1;
  const laptopY =
    interpolate(laptopEnter, [0, 1], [680, 96]) - pushProgress * 98;
  const laptopOpacity = frame < 58 ? 0 : 1;

  // Subtle background studio light radial drift
  const lightX = interpolate(orbitProgress, [0, 1], [50, 62]);
  const lightY = interpolate(orbitProgress, [0, 1], [42, 34]);

  // Ambient studio architectural arcs
  const ringScale = 1 + orbitProgress * 0.16 + pushProgress * 0.35;
  const ringOpacity = interpolate(frame, [120, 160], [0.45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F3F2EE",
        overflow: "hidden",
        perspective: 1600,
        fontFamily: "'Helvetica Neue', Arial, sans-serif",
      }}
    >
      {/* Seamless studio lighting wash matching #F3F2EE -> #FFFFFF */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 68% 68% at ${lightX}% ${lightY}%, #FFFFFF 0%, #F3F2EE 58%, #E9E7E1 100%)`,
        }}
      />

      {/* Ultra-subtle concentric studio parallax lines */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity: ringOpacity,
          transform: `scale(${ringScale})`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 680,
            height: 680,
            borderRadius: "50%",
            border: "1px solid rgba(17, 17, 17, 0.06)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 960,
            height: 960,
            borderRadius: "50%",
            border: "1px solid rgba(229, 9, 20, 0.07)",
          }}
        />
      </AbsoluteFill>

      {/* Studio horizontal desk surface line matching reference video's clean white desk */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 185,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(235,233,227,0.98) 100%)",
          borderTop: "1px solid rgba(17,17,17,0.06)",
          transform: `translateY(${pushProgress * 190}px)`,
          opacity: interpolate(frame, [120, 160], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />

      {/* Centered portrait stage with 3D orbital perspective */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 24,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 495,
            height: 655,
            transformStyle: "preserve-3d",
            transform: `translate3d(${portraitTranslateX}px, ${portraitTranslateY}px, 0) rotateY(${portraitRotateY}deg) rotateX(${portraitRotateX}deg) scale(${portraitScale})`,
            opacity: portraitOpacity,
          }}
        >
          {/* Red editorial accent plate sliding subtly behind portrait */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "#E50914",
              transform: `translate(${redFrameX}px, ${redFrameY}px) rotate(${redFrameRotate}deg)`,
              opacity: redFrameOpacity * 0.92,
              boxShadow: "0 30px 70px rgba(229, 9, 20, 0.16)",
            }}
          />

          {/* Soft contact ground shadow */}
          <div
            style={{
              position: "absolute",
              left: 34,
              right: 34,
              bottom: -26,
              height: 44,
              borderRadius: "50%",
              background: "rgba(17, 17, 17, 0.18)",
              filter: "blur(22px)",
            }}
          />

          {/* Real portrait frame — Saif's untouched uploaded photo */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "hidden",
              backgroundColor: "#ECEAE4",
              boxShadow: "0 32px 90px rgba(17, 17, 17, 0.14)",
              border: "8px solid #FFFFFF",
            }}
          >
            <Img
              src={staticFile("saif-portrait.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 18%",
                transform: `scale(${innerPhotoScale})`,
              }}
            />

            {/* Subtle glass sweep highlight as camera orbits */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(115deg, transparent ${
                  30 + orbitProgress * 40
                }%, rgba(255,255,255,0.28) ${
                  44 + orbitProgress * 40
                }%, transparent ${58 + orbitProgress * 40}%)`,
                pointerEvents: "none",
              }}
            />
          </div>

          {/* Signature red hand-drawn curved arrow from reference video */}
          <svg
            width="108"
            height="92"
            viewBox="0 0 108 92"
            fill="none"
            style={{
              position: "absolute",
              top: 72,
              right: -76,
              opacity: arrowOpacity,
              filter: "drop-shadow(0 2px 4px rgba(229,9,20,0.12))",
            }}
          >
            <path
              d="M96 8 C 72 18, 42 44, 16 74"
              stroke="#E50914"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="130"
              strokeDashoffset={130 * (1 - arrowDraw)}
            />
            <path
              d="M28 74 L 14 76 L 18 61"
              stroke="#E50914"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={arrowDraw > 0.7 ? 1 : 0}
            />
          </svg>
        </div>
      </AbsoluteFill>

      {/* Minimal red-lid MacBook-inspired screen portal — camera pushes straight through it! */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 580,
            transform: `translateY(${laptopY}px) scale(${laptopScale})`,
            opacity: laptopOpacity,
            transformOrigin: "50% 42%",
          }}
        >
          {/* Screen lid bezel */}
          <div
            style={{
              backgroundColor: "#E50914",
              padding: "14px 14px 18px",
              borderRadius: "18px 18px 6px 6px",
              boxShadow: "0 40px 110px rgba(17, 17, 17, 0.24)",
            }}
          >
            <div
              style={{
                backgroundColor: "#FFFFFF",
                aspectRatio: "16 / 10",
                borderRadius: 6,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: 32,
                boxShadow: "inset 0 0 0 1px rgba(17,17,17,0.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: interpolate(pushProgress, [0.35, 0.75], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "#111111",
                  }}
                >
                  SAIF <span style={{ color: "#E50914", fontStyle: "italic" }}>h.</span>
                </span>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "#E50914",
                  }}
                />
              </div>

              <div
                style={{
                  textAlign: "center",
                  opacity: interpolate(pushProgress, [0.25, 0.65], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color: "#525252",
                    marginBottom: 12,
                  }}
                >
                  YOU&apos;RE INSIDE THE SCREEN NOW
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    letterSpacing: "-0.04em",
                    lineHeight: 1.08,
                    color: "#111111",
                  }}
                >
                  Workflows{" "}
                  <span style={{ color: "#E50914", fontStyle: "italic", fontWeight: 400 }}>
                    end to end.
                  </span>
                </div>
              </div>

              <div
                style={{
                  height: 2,
                  backgroundColor: "#E5E5E5",
                  width: "100%",
                  overflow: "hidden",
                  opacity: interpolate(pushProgress, [0.3, 0.6], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${Math.round(interpolate(frame, [52, 145], [15, 100], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }))}%`,
                    backgroundColor: "#E50914",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Slim red metallic base edge */}
          <div
            style={{
              height: 12,
              margin: "0 -22px",
              background: "linear-gradient(180deg, #B80710 0%, #E50914 45%, #8F050C 100%)",
              borderRadius: "0 0 12px 12px",
              opacity: interpolate(pushProgress, [0, 0.5], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Pure #FFFFFF seamless end-frame matching Section 01 */}
      <AbsoluteFill
        style={{
          backgroundColor: "#FFFFFF",
          opacity: whiteoutOpacity,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
