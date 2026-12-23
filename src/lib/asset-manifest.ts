/**
 * Centralized asset manifest for Saif Hossain's portfolio.
 * Reflects Phase 1 audit documented in ASSET_MAPPING.md.
 *
 * Drop-in activation:
 * - Portrait: add `public/images/saif-portrait.webp` and set `portrait.src`.
 * - 8s Hero video: add `public/videos/hero-intro.mp4` (and optional poster)
 *   and set `heroVideo.src`.
 * - Resume PDF: add `public/resume/Saif-Hossain-Resume.pdf` and set
 *   `resume.src`.
 */

export const ASSET_MANIFEST = {
  portrait: {
    src: null as string | null,
    alt: "Portrait of Saif Hossain",
    width: 900,
    height: 1125,
  },
  heroVideo: {
    src: null as string | null,
    poster: null as string | null,
    ariaLabel:
      "Cinematic introduction sequence of Saif Hossain typing on a silver MacBook at a white desk",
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
