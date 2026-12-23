/**
 * Centralized asset manifest for Saif Hossain's portfolio.
 * Updated with supplied portrait photo and Remotion-rendered scroll-synced hero video.
 */

export const ASSET_MANIFEST = {
  portrait: {
    src: "/images/saif-portrait.webp" as string | null,
    fallbackSrc: "/images/saif-portrait.jpg",
    alt: "Portrait of Saif Hossain wearing a navy blazer, white shirt, and glasses",
    width: 771,
    height: 1024,
  },
  heroVideo: {
    src: "/videos/hero-intro.mp4" as string | null,
    poster: "/images/hero-poster.webp" as string | null,
    frameCount: 180,
    framePath: (index: number) =>
      `/images/hero-frames/frame_${String(index).padStart(3, "0")}.webp`,
    ariaLabel:
      "Scroll-controlled continuous camera orbit around Saif Hossain typing on a burgundy MacBook at a white desk, pushing into the glowing white screen",
  },
  resume: {
    src: null as string | null,
    downloadName: "Saif-Hossain-Resume.pdf",
  },
  posters: {
    socialMediaAgent: "/images/posters/social-media-agent-automation.webp",
    aiContentPublishing: "/images/posters/ai-content-publishing-system.webp",
    aiLeadGenOutreach: "/images/posters/ai-powered-lead-generation-outreach.webp",
    bulkEmailAutomation: "/images/posters/bulk-email-automation.webp",
    leadQualificationBooking:
      "/images/posters/lead-qualification-appointment-booking.webp",
    hybridEnterpriseAutomation:
      "/images/posters/hybrid-low-code-enterprise-automation.webp",
    adaptiveHitlRag: "/images/posters/adaptive-hitl-rag-orchestrator.webp",
    timeAndTide: "/images/posters/time-and-tide.webp",
    sumeri: "/images/posters/sumeri.webp",
    neocutDigital: "/images/posters/neocut-digital.webp",
    siEnterprise: "/images/posters/si-enterprise.webp",
    freelanceVideoEditing: "/images/posters/freelance-video-editing.webp",
    brandPromotionalVideos: "/images/posters/brand-promotional-videos.webp",
    autoliniumSocialPromo: "/images/posters/autolinium-social-promo-videos.webp",
    aiExplainerVideos: "/images/posters/ai-explainer-videos.webp",
    cinematicVideoEdits: "/images/posters/cinematic-video-edits.webp",
    kidsAnimationCartoons: "/images/posters/kids-animation-cartoon-videos.webp",
    medicalExplainer3d: "/images/posters/medical-explainer-3d-visuals.webp",
    productPromotionVideos: "/images/posters/product-promotion-videos.webp",
  },
} as const;
