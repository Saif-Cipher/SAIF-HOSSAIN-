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
 * Beat-mapped continuous 8-second (240 frames @ 30fps, 1600×900)
 * Silver MacBook Pro camera film authored with `motion-design` + `mockup-device-3d`
 * craft principles (zero teleports, zero double-exposure, physical camera arc,
 * real HTML embedded inside the MacBook screen, ground mirror reflection).
 *
 * Beat map:
 *   0–42    (0.0–1.4s): Studio establish — Saif behind Silver MacBook Pro,
 *                       subtle breathing dolly + red hand-drawn arrow cue.
 *   42–112  (1.4–3.7s): Seamless spatial hand-off — camera sweeps sideways and
 *                       pushes down across the white desk; the studio hero
 *                       recedes in 3D space (translateZ / rotateY / soft blur)
 *                       while the precision 3D Silver MacBook Pro glides in on
 *                       a continuous arc (rotateY -18° -> -5°, rotateX 12° -> 4°)
 *                       with deck hinge, mirror reflection & glass sheen.
 *   112–156 (3.7–5.2s): Lock dead-center straight onto the Retina display
 *                       (rotateY 0°, rotateX 0°). Inside the glass sits the
 *                       actual Portfolio Intro typography softly defocused.
 *   156–224 (5.2–7.5s): Exponential camera push STRAIGHT THROUGH the MacBook
 *                       bezel into the screen — bezel flies past viewport edges
 *                       while "Hello, I'm Saif —" sharpens blur(10px) -> 0px.
 *   224–240 (7.5–8.0s): Exact pure #FFFFFF match-cut hold directly into Section 01.
 */
const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const HeroIntro: React.FC = () => {
  const frame = useCurrentFrame();

  const easeCamera = Easing.bezier(0.42, 0, 0.22, 1);
  const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
  const easeIn = Easing.bezier(0.55, 0.05, 0.75, 0.25);

  // Beat 1 & 2: Studio photo receding cleanly on a smooth spatial arc
  const studioPush = interpolate(frame, [0, 52], [0, 1], { ...clamp, easing: easeCamera });
  const studioPull = interpolate(frame, [40, 108], [0, 1], { ...clamp, easing: easeCamera });

  const bgScale = 1 + studioPush * 0.07 + studioPull * 0.38;
  const bgX = interpolate(studioPull, [0, 1], [0, -140]);
  const bgY = interpolate(studioPull, [0, 1], [0, -68]);
  const bgRotateY = interpolate(studioPull, [0, 1], [0, 12]);
  const bgBlur = interpolate(frame, [44, 102], [0, 18], { ...clamp, easing: easeOut });
  const bgOpacity = interpolate(frame, [52, 106], [1, 0], { ...clamp, easing: easeCamera });

  // Beat 1: Hand-drawn red arrow cue (matches reference hero)
  const arrowDraw = interpolate(frame, [4, 28], [0, 1], { ...clamp, easing: easeOut });
  const arrowOpacity = interpolate(frame, [32, 54], [1, 0], clamp);

  // Beat 2: Aluminum specular sheen on the closed Silver MacBook lid during Beat 1
  const lidSheenX = interpolate(frame, [6, 62], [-30, 130], { ...clamp, easing: easeCamera });

  // Beat 2 → 3: Precision 3D Silver MacBook Pro turntable arrival & alignment (solid, zero chest ghosting!)
  const arcT = interpolate(frame, [46, 118], [0, 1], { ...clamp, easing: easeOut });
  const lockT = interpolate(frame, [108, 152], [0, 1], { ...clamp, easing: easeCamera });
  const macOpacity = frame < 46 ? 0 : 1;

  // Smooth orbital arc: enters solidly from below/right angled (-20° yaw, 14° pitch), locks dead-on 0°/0°
  const macX = interpolate(arcT, [0, 1], [420, 26]) * (1 - lockT);
  const macY = interpolate(arcT, [0, 1], [680, 14]) * (1 - lockT);
  const macRotateY = interpolate(arcT, [0, 1], [-22, -6]) * (1 - lockT);
  const macRotateX = interpolate(arcT, [0, 1], [16, 4]) * (1 - lockT);
  const macBaseScale = interpolate(arcT, [0, 1], [0.8, 0.96]) + lockT * 0.08;

  // Beat 4: Exponential push STRAIGHT THROUGH the MacBook glass screen!
  const enterT = interpolate(frame, [152, 226], [0, 1], { ...clamp, easing: easeIn });
  const macScale = macBaseScale * (1 + enterT * 3.1);
  const macEnterY = macY + enterT * 36;

  // Screen interior: embedded headline holds crystal-sharp, then dissolves cleanly to pure white BEFORE bezel exit (zero clipped letters!)
  const innerBlur = interpolate(frame, [108, 134], [8, 0], clamp);
  const innerScale = interpolate(enterT, [0, 1], [0.98, 1.04]);
  const innerIn = interpolate(frame, [104, 128], [0, 1], { ...clamp, easing: easeOut });
  const innerOut = interpolate(frame, [168, 194], [1, 0], { ...clamp, easing: easeCamera });
  const innerRevealOp = Math.min(innerIn, innerOut);
  const deckFade = interpolate(enterT, [0, 0.35], [1, 0], clamp);

  // Subtle glass lens refraction highlight gliding across MacBook screen (mockup-device-3d)
  const flareX = interpolate(frame, [60, 168], [-20, 118], { ...clamp, easing: easeCamera });
  const flareOp = interpolate(frame, [58, 96, 152, 182], [0, 0.48, 0.36, 0], clamp);

  // Match-cut handoff into pure #FFFFFF Section 01
  const handoffOp = interpolate(frame, [212, 238], [0, 1], { ...clamp, easing: easeCamera });

  // World backdrop subtly shifts #EAE9E5 -> #FFFFFF as camera enters the screen
  const worldGlowOp = interpolate(frame, [95, 195], [0, 1], { ...clamp, easing: easeCamera });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EAE9E5",
        overflow: "hidden",
        perspective: 2200,
        fontFamily: "'Helvetica Neue', 'DM Sans', Arial, sans-serif",
      }}
    >
      {/* Pure white world bloom underneath as camera moves into the screen */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 75% 75% at 50% 48%, #FFFFFF 0%, #F5F4F0 58%, #EAE9E5 100%)",
          opacity: worldGlowOp,
        }}
      />

      {/* LAYER 1: Studio establishing shot (Saif behind Silver MacBook Pro) receding in 3D space */}
      {bgOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: bgOpacity,
            filter: bgBlur > 0.2 ? `blur(${bgBlur.toFixed(2)}px)` : undefined,
            transformStyle: "preserve-3d",
            transform: `translate3d(${bgX}px, ${bgY}px, 0) scale(${bgScale}) rotateY(${bgRotateY}deg)`,
            transformOrigin: "50% 56%",
          }}
        >
          <Img
            src={staticFile("kf_silver_macbook.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 45%",
            }}
          />

          {/* Metallic sheen gliding across the closed silver MacBook lid */}
          {frame < 72 && (
            <div
              style={{
                position: "absolute",
                left: 598,
                top: 586,
                width: 407,
                height: 250,
                borderRadius: 10,
                overflow: "hidden",
                pointerEvents: "none",
                opacity: interpolate(frame, [6, 18, 52, 70], [0, 0.58, 0.45, 0], clamp),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `linear-gradient(112deg, transparent ${lidSheenX - 22}%, rgba(255,255,255,0.72) ${lidSheenX}%, transparent ${lidSheenX + 22}%)`,
                }}
              />
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* Hand-drawn red arrow cue pointing toward Saif */}
      {arrowOpacity > 0.01 && (
        <svg
          width="112"
          height="92"
          viewBox="0 0 112 92"
          fill="none"
          style={{
            position: "absolute",
            top: 120,
            left: 960,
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

      {/* LAYER 2: Full 3D Silver MacBook Pro (mockup-device-3d craft + embedded live Intro UI) */}
      {macOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: macOpacity,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "relative",
              width: 840,
              transformOrigin: "50% 47%",
              transform: `translate3d(${macX}px, ${macEnterY}px, 0) scale(${macScale}) rotateY(${macRotateY}deg) rotateX(${macRotateX}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Outer brushed anodized silver aluminum lid */}
            <div
              style={{
                background:
                  "linear-gradient(155deg, #F4F5F7 0%, #D5D8DF 48%, #B2B7C1 100%)",
                padding: 4,
                borderRadius: "24px 24px 10px 10px",
                boxShadow:
                  "0 50px 120px rgba(17, 17, 17, 0.2), 0 12px 28px rgba(17, 17, 17, 0.08)",
              }}
            >
              {/* Razor-thin black glass display bezel */}
              <div
                style={{
                  position: "relative",
                  backgroundColor: "#0E0F12",
                  padding: "16px 14px 22px",
                  borderRadius: "20px 20px 7px 7px",
                  overflow: "hidden",
                }}
              >
                {/* MacBook Pro camera notch */}
                <div
                  style={{
                    position: "absolute",
                    top: 15,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 112,
                    height: 18,
                    backgroundColor: "#0E0F12",
                    borderBottomLeftRadius: 8,
                    borderBottomRightRadius: 8,
                    zIndex: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      backgroundColor: "#1E293B",
                    }}
                  />
                </div>

                {/* Actual Portfolio Intro UI rendered INSIDE the Liquid Retina display */}
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16 / 10",
                    backgroundColor: "#FFFFFF",
                    borderRadius: 6,
                    overflow: "hidden",
                    padding: "24px 36px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  {/* Mini navbar echoing the actual site */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#111111",
                      opacity: interpolate(enterT, [0.4, 0.8], [0.85, 0], clamp),
                    }}
                  >
                    <span>
                      Saif{" "}
                      <span
                        style={{
                          fontFamily: "Georgia, serif",
                          fontStyle: "italic",
                          fontWeight: 400,
                          color: "#E50914",
                        }}
                      >
                        h.
                      </span>
                    </span>
                    <span style={{ color: "#737373", fontWeight: 500, letterSpacing: "0.02em" }}>
                      About &nbsp; Skills &nbsp; Work &nbsp; Journey &nbsp; Contact
                    </span>
                  </div>

                  {/* Embedded headline centered cleanly inside Retina display */}
                  <div
                    style={{
                      maxWidth: 620,
                      margin: "0 auto",
                      textAlign: "center",
                      opacity: innerRevealOp,
                      filter: innerBlur > 0.2 ? `blur(${innerBlur.toFixed(2)}px)` : undefined,
                      transform: `scale(${innerScale})`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 40,
                        fontWeight: 700,
                        letterSpacing: "-0.04em",
                        lineHeight: 1.04,
                        color: "#111111",
                      }}
                    >
                      Hello, I&apos;m{" "}
                      <span
                        style={{
                          fontFamily: "Georgia, serif",
                          fontStyle: "italic",
                          fontWeight: 400,
                          color: "#E50914",
                        }}
                      >
                        Saif
                      </span>{" "}
                      — an AI automation engineer who builds systems{" "}
                      <span
                        style={{
                          backgroundColor: "#E50914",
                          color: "#FFFFFF",
                          padding: "0 10px",
                          display: "inline-block",
                        }}
                      >
                        end to end.
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      height: 1,
                      width: "100%",
                      backgroundColor: "#ECEAE4",
                      opacity: interpolate(enterT, [0.35, 0.75], [1, 0], clamp),
                    }}
                  />

                  {/* Subtle glass-lens refraction sweep (mockup-device-3d) */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      pointerEvents: "none",
                      opacity: flareOp,
                      background: `radial-gradient(ellipse 36% 65% at ${flareX}% 30%, rgba(255,255,255,0.68) 0%, transparent 70%)`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Machined silver aluminum unibody base deck */}
            <div
              style={{
                position: "relative",
                margin: "0 -58px",
                height: 22,
                background:
                  "linear-gradient(180deg, #E8E9ED 0%, #C8CCD4 52%, #9DA2AC 100%)",
                borderRadius: "4px 4px 20px 20px",
                boxShadow: "0 20px 38px rgba(17,17,17,0.16)",
                opacity: deckFade,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 120,
                  height: 7,
                  background: "linear-gradient(180deg, #A9AEB7 0%, #CDD1D9 100%)",
                  borderBottomLeftRadius: 7,
                  borderBottomRightRadius: 7,
                }}
              />
            </div>

            {/* Ground mirror reflection (mockup-device-3d) */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: "calc(100% + 12px)",
                height: 92,
                background:
                  "linear-gradient(180deg, rgba(17,17,17,0.12) 0%, rgba(17,17,17,0.03) 45%, transparent 100%)",
                filter: "blur(10px)",
                transform: "scaleX(1.06)",
                opacity: deckFade * 0.65,
                borderRadius: "50%",
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* Exact pure #FFFFFF match-cut directly into Section 01 */}
      <AbsoluteFill
        style={{
          backgroundColor: "#FFFFFF",
          opacity: handoffOp,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
