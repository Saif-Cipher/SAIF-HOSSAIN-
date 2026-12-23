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
 * Continuous, zero-jump, single-shot 8-second (240 frames @ 30fps)
 * Silver MacBook Pro camera-dolly & screen-entry sequence built in Remotion.
 *
 * ZERO human cross-fade ghosting — strictly continuous camera physics:
 *   0–96    (0.0–3.2s): Continuous smooth dolly push-in on Saif behind the
 *                       anodized silver MacBook Pro, delicate studio sheen
 *                       gliding across the brushed aluminum lid + red arrow cue.
 *   82–176  (2.7–5.9s): Seamless 3D MacBook Pro display unfolds forward in
 *                       perspective (rotateX 76° -> 0°), pure white Liquid
 *                       Retina screen with thin black bezel, subtle notch, and
 *                       machined aluminum rim while background eases to shallow DoF.
 *   164–240 (5.5–8.0s): Exponential push straight into the luminous white Retina
 *                       display -> fills 100% #FFFFFF into Section 01.
 */
const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const HeroIntro: React.FC = () => {
  const frame = useCurrentFrame();

  const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
  const easeOutCubic = Easing.bezier(0.22, 1, 0.36, 1);
  const easePushIn = Easing.bezier(0.65, 0, 0.35, 1);

  // Continuous studio dolly-in (zero pose jump!)
  const dolly = interpolate(frame, [0, 145], [0, 1], { ...clamp, easing: easeInOut });
  const bgScale = 1 + dolly * 0.62;
  const bgY = interpolate(dolly, [0, 1], [0, -145]);
  // Soft depth-of-field only after MacBook display unfolds forward
  const bgBlur = interpolate(frame, [96, 152], [0, 16], { ...clamp, easing: easeOutCubic });
  const bgFade = interpolate(frame, [152, 200], [1, 0], { ...clamp, easing: easeInOut });

  // Specular aluminum rim light sweeping smoothly across the closed silver MacBook lid
  const sheenX = interpolate(frame, [12, 100], [-40, 140], { ...clamp, easing: easeInOut });

  // Curved red hand-drawn arrow cue on opening beat
  const arrowDraw = interpolate(frame, [4, 28], [0, 1], { ...clamp, easing: easeOutCubic });
  const arrowOpacity = interpolate(frame, [50, 76], [1, 0], clamp);

  // Continuous 3D MacBook Pro display unfolding straight out of the aluminum lid position
  const unfold = interpolate(frame, [80, 158], [0, 1], { ...clamp, easing: easeOutCubic });
  const lidOpacity = interpolate(frame, [78, 102], [0, 1], { ...clamp, easing: easeOutCubic });
  const lidRotateX = interpolate(unfold, [0, 1], [68, 0]);
  const lidScale = interpolate(unfold, [0, 1], [0.58, 1.0]);
  const lidY = interpolate(unfold, [0, 1], [235, 0]);

  // Continuous zoom straight INSIDE the glowing white Retina screen
  const enterT = interpolate(frame, [156, 232], [0, 1], { ...clamp, easing: easePushIn });
  const finalScale = lidScale * (1 + enterT * 3.15);
  const finalY = lidY + enterT * 18;

  // Inner screen whisper headline fades gracefully as you enter the white glass
  const screenTextOp = interpolate(frame, [118, 142, 178, 204], [0, 1, 1, 0], clamp);
  const whiteout = interpolate(frame, [202, 234], [0, 1], { ...clamp, easing: easeInOut });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EAE9E5",
        overflow: "hidden",
        perspective: 2200,
        fontFamily: "'Helvetica Neue', Arial, sans-serif",
      }}
    >
      {/* LAYER 1: Single continuous studio photograph of Saif behind the Silver MacBook Pro */}
      <AbsoluteFill
        style={{
          opacity: bgFade,
          filter: bgBlur > 0.2 ? `blur(${bgBlur.toFixed(2)}px)` : undefined,
        }}
      >
        <Img
          src={staticFile("kf_silver_macbook.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 45%",
            transformOrigin: "50% 72%",
            transform: `translate3d(0, ${bgY}px, 0) scale(${bgScale})`,
          }}
        />

        {/* Delicate metallic glint sliding across the exact silver MacBook lid box */}
        {frame < 105 && (
          <div
            style={{
              position: "absolute",
              left: 598,
              top: 586,
              width: 407,
              height: 250,
              borderRadius: 10,
              overflow: "hidden",
              transformOrigin: `${800 - 598}px ${648 - 586}px`,
              pointerEvents: "none",
              opacity: interpolate(frame, [10, 24, 88, 104], [0, 0.55, 0.55, 0], clamp),
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(112deg, transparent ${sheenX - 24}%, rgba(255,255,255,0.65) ${sheenX}%, transparent ${sheenX + 24}%)`,
              }}
            />
          </div>
        )}
      </AbsoluteFill>

      {/* Delicate red hand-drawn arrow pointing to Saif (draws smoothly on scroll) */}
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
            transform: `translate3d(0, ${bgY * 0.4}px, 0)`,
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

      {/* LAYER 2: Continuous 3D Precision Silver MacBook Pro Display */}
      {lidOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: lidOpacity,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: 820,
              transformOrigin: "50% 56%",
              transform: `translate3d(0, ${finalY}px, 0) scale(${finalScale}) rotateX(${lidRotateX}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Outer machined silver aluminum chassis edge */}
            <div
              style={{
                background:
                  "linear-gradient(145deg, #F0F1F4 0%, #D3D6DC 45%, #B8BCC4 100%)",
                padding: 3.5,
                borderRadius: "24px 24px 10px 10px",
                boxShadow:
                  "0 55px 130px rgba(17, 17, 17, 0.22), 0 12px 30px rgba(17, 17, 17, 0.1)",
              }}
            >
              {/* Razor-thin black glass display bezel */}
              <div
                style={{
                  position: "relative",
                  backgroundColor: "#0F0F11",
                  padding: "16px 14px 22px",
                  borderRadius: "21px 21px 8px 8px",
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
                    backgroundColor: "#0F0F11",
                    borderBottomLeftRadius: 8,
                    borderBottomRightRadius: 8,
                    zIndex: 5,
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
                      backgroundColor: "#1D2636",
                      boxShadow: "inset 0 0 1px rgba(255,255,255,0.35)",
                    }}
                  />
                </div>

                {/* Pure luminous #FFFFFF Liquid Retina display */}
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16 / 10",
                    backgroundColor: "#FFFFFF",
                    borderRadius: 6,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      textAlign: "center",
                      opacity: screenTextOp,
                      transform: `scale(${1 + enterT * 0.12})`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "#737373",
                        marginBottom: 14,
                      }}
                    >
                      Inside the screen
                    </div>
                    <div
                      style={{
                        fontSize: 44,
                        fontWeight: 700,
                        letterSpacing: "-0.04em",
                        lineHeight: 1.04,
                        color: "#111111",
                      }}
                    >
                      Workflows{" "}
                      <span
                        style={{
                          fontFamily: "Georgia, serif",
                          fontStyle: "italic",
                          fontWeight: 400,
                          color: "#E50914",
                        }}
                      >
                        end to end.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Precision milled silver MacBook Pro unibody base deck */}
            <div
              style={{
                position: "relative",
                margin: "0 -54px",
                height: 20,
                background:
                  "linear-gradient(180deg, #E6E7EB 0%, #C7CBD2 52%, #9EA3AC 100%)",
                borderRadius: "4px 4px 18px 18px",
                boxShadow: "0 22px 44px rgba(17,17,17,0.16)",
                opacity: interpolate(enterT, [0, 0.35], [1, 0], clamp),
              }}
            >
              {/* Classic thumb-scoop notch */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 118,
                  height: 7,
                  background: "linear-gradient(180deg, #AEB3BC 0%, #CBD0D7 100%)",
                  borderBottomLeftRadius: 7,
                  borderBottomRightRadius: 7,
                }}
              />
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Seamless #FFFFFF dissolve matching Section 01 */}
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
