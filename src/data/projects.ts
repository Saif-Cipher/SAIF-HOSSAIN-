import { ASSET_MANIFEST } from "@/lib/asset-manifest";

export type ProjectCategory = "automation" | "web" | "video";

export interface ProjectItem {
  slug: string;
  order: number;
  category: ProjectCategory;
  categoryLabel: string;
  title: string;
  shortTitle: string;
  summary: string;
  details: string;
  thumbnail: string;
  alt: string;
  /** Light-background posters receive a crisp hairline border against #FFFFFF */
  lightPoster?: boolean;
  /** Only populated when verified in the supplied TXT files */
  tools?: string[];
  liveUrl?: string;
  repoUrl?: string;
  statusLabel: string;
  contextNote?: string;
  pendingVerification?: string[];
  artworkNote: string;
}

export const CATEGORY_META: Record<
  ProjectCategory,
  { id: string; code: string; label: string; headline: string; description: string }
> = {
  automation: {
    id: "work-automation",
    code: "A",
    label: "AI Automation & Workflow Systems",
    headline: "Systems that connect.",
    description:
      "The seven confirmed automation and workflow projects documented in the corrected project inventory.",
  },
  web: {
    id: "work-web",
    code: "B",
    label: "Websites & Applications",
    headline: "Interfaces built to be felt.",
    description:
      "Live deployed web concepts, agency websites, and application projects linked from the master portfolio reference.",
  },
  video: {
    id: "work-video",
    code: "C",
    label: "Video & Creative Production",
    headline: "Pacing, cut, and story.",
    description:
      "Creative editing, promotional films, explainers, animation, and AI-assisted visual production categories.",
  },
};

export const PROJECTS: ProjectItem[] = [
  // =========================================================================
  // A. AI AUTOMATION & WORKFLOW SYSTEMS — EXACTLY 7 CONFIRMED PROJECTS
  // =========================================================================
  {
    slug: "social-media-agent-automation",
    order: 1,
    category: "automation",
    categoryLabel: "AI Automation & Workflow Systems",
    title: "Social Media Agent/Automation",
    shortTitle: "Social Media Agent",
    summary:
      "An AI-assisted social media automation project supporting social media activities through an agent or connected workflow.",
    details:
      "An automation project focused on supporting social media activities through an AI agent or connected workflow. The exact supported platforms, tasks, agent behavior, integrations, and automation steps are kept conservative pending full workflow documentation.",
    thumbnail: ASSET_MANIFEST.posters.socialMediaAgent,
    alt: "Poster artwork for Social Media Agent and Automation showing an orbital workflow diagram",
    statusLabel: "Status to be confirmed",
    pendingVerification: [
      "Supported social media platforms",
      "Tasks handled by the agent",
      "Content creation or scheduling capabilities",
      "Publishing and approval workflow",
      "Integrations and automation sequence",
    ],
    artworkNote:
      "Supplied 16:9 concept poster artwork — not a screenshot of a live workflow canvas.",
  },
  {
    slug: "ai-content-publishing-system",
    order: 2,
    category: "automation",
    categoryLabel: "AI Automation & Workflow Systems",
    title: "AI Content Publishing System",
    shortTitle: "AI Content Publishing",
    summary:
      "An AI-assisted content publishing system focused on supporting and organizing content publishing workflows.",
    details:
      "An AI-assisted system for managing content publishing workflows. Specific content formats, generation steps, publishing platforms, approval stages, and integrations have not yet been formally documented.",
    thumbnail: ASSET_MANIFEST.posters.aiContentPublishing,
    alt: "Light editorial poster artwork for AI Content Publishing System illustrating Ingest, Compose, Verify, and Publish stages",
    lightPoster: true,
    statusLabel: "Status to be confirmed",
    pendingVerification: [
      "Content formats",
      "Content generation steps",
      "Publishing platforms",
      "Scheduling and approval process",
      "Integrations and workflow sequence",
    ],
    artworkNote:
      "Supplied 16:9 concept poster artwork — not a screenshot of a live workflow canvas.",
  },
  {
    slug: "ai-powered-lead-generation-outreach",
    order: 3,
    category: "automation",
    categoryLabel: "AI Automation & Workflow Systems",
    title: "AI-Powered Lead Generation & Personalized Outreach",
    shortTitle: "Lead Gen & Outreach",
    summary:
      "An automation project focused on discovering potential leads and preparing tailored outreach communication.",
    details:
      "An automation project focused on lead generation and personalized outreach. The exact lead sources, data enrichment process, personalization logic, outreach channels, and CRM or storage integrations are pending documentation.",
    thumbnail: ASSET_MANIFEST.posters.aiLeadGenOutreach,
    alt: "Poster artwork for AI-Powered Lead Generation and Personalized Outreach featuring a green signal radar graphic",
    statusLabel: "Status to be confirmed",
    pendingVerification: [
      "Lead sources",
      "Data enrichment process",
      "Personalization logic",
      "Outreach channels",
      "CRM or data-storage integrations",
    ],
    artworkNote:
      "Supplied 16:9 concept poster artwork — not a screenshot of a live workflow canvas.",
  },
  {
    slug: "bulk-email-automation",
    order: 4,
    category: "automation",
    categoryLabel: "AI Automation & Workflow Systems",
    title: "Bulk Email Automation",
    shortTitle: "Bulk Email Automation",
    summary:
      "An automation project for streamlining bulk email workflows and reducing repetitive manual sending tasks.",
    details:
      "An automation project for handling bulk email workflows. The specific email provider, contact data source, campaign segmentation logic, scheduling configuration, and reporting setup are pending documentation.",
    thumbnail: ASSET_MANIFEST.posters.bulkEmailAutomation,
    alt: "Poster artwork for Bulk Email Automation featuring layered amber envelope vectors",
    statusLabel: "Status to be confirmed",
    pendingVerification: [
      "Email provider",
      "Contact data source",
      "Campaign and segmentation logic",
      "Scheduling and sending configuration",
      "Tracking or reporting capabilities",
    ],
    artworkNote:
      "Supplied 16:9 concept poster artwork — not a screenshot of a live workflow canvas.",
  },
  {
    slug: "lead-qualification-appointment-booking",
    order: 5,
    category: "automation",
    categoryLabel: "AI Automation & Workflow Systems",
    title: "Lead Qualification & Appointment Booking System",
    shortTitle: "Lead Qualification & Booking",
    summary:
      "An automation system focused on qualifying incoming leads and supporting appointment booking workflows.",
    details:
      "An automation system focused on handling incoming leads, qualifying them, and supporting appointment booking. Exact qualification criteria, communication channels, booking and calendar integrations, and follow-up flows are pending verification.",
    thumbnail: ASSET_MANIFEST.posters.leadQualificationBooking,
    alt: "Poster artwork for Lead Qualification and Appointment Booking System showing a blue funnel leading to a booking grid",
    statusLabel: "Status to be confirmed",
    pendingVerification: [
      "Lead qualification questions and criteria",
      "Communication channels",
      "Booking and calendar integrations",
      "Confirmation and follow-up workflow",
      "Data storage and CRM integrations",
    ],
    artworkNote:
      "Supplied 16:9 concept poster artwork — not a screenshot of a live workflow canvas.",
  },
  {
    slug: "hybrid-low-code-enterprise-automation",
    order: 6,
    category: "automation",
    categoryLabel: "AI Automation & Workflow Systems",
    title: "Hybrid Low-Code Enterprise Automation System",
    shortTitle: "Hybrid Low-Code Automation",
    summary:
      "A low-code enterprise automation project connecting business processes and digital tools into coordinated workflows.",
    details:
      "A low-code enterprise automation project intended to connect business processes and digital tools into coordinated workflows. Exact platforms, services, review steps, and system architecture are pending full case-study verification.",
    thumbnail: ASSET_MANIFEST.posters.hybridEnterpriseAutomation,
    alt: "Poster artwork for Hybrid Low-Code Enterprise Automation System illustrating an orange low-code orchestrator blueprint",
    statusLabel: "Status to be confirmed",
    pendingVerification: [
      "Business process being automated",
      "Platforms and services connected",
      "Workflow architecture",
      "Human review or approval steps",
      "Data flow and integration details",
    ],
    artworkNote:
      "Supplied 16:9 concept poster artwork — not a screenshot of a live workflow canvas.",
  },
  {
    slug: "adaptive-hitl-rag-orchestrator",
    order: 7,
    category: "automation",
    categoryLabel: "AI Automation & Workflow Systems",
    title: "Adaptive Human-in-the-Loop (HITL) RAG Orchestrator",
    shortTitle: "Adaptive HITL RAG Orchestrator",
    summary:
      "A retrieval-augmented generation (RAG) orchestration project combining retrieval workflows with human review and intervention.",
    details:
      "A retrieval-augmented generation (RAG) orchestration project that includes a human-in-the-loop component, combining retrieval and orchestration with human review or intervention. Specific knowledge sources, retrieval pipeline, models, and review points are pending documentation.",
    thumbnail: ASSET_MANIFEST.posters.adaptiveHitlRag,
    alt: "Poster artwork for Adaptive Human-in-the-Loop RAG Orchestrator depicting a vector network passing through a human review eye gate",
    statusLabel: "Status to be confirmed",
    pendingVerification: [
      "Knowledge sources and retrieval method",
      "RAG pipeline and orchestration logic",
      "Model(s) used",
      "Human review or intervention points",
      "Evaluation and error-handling process",
    ],
    artworkNote:
      "Supplied 16:9 concept poster artwork — not a screenshot of a live workflow canvas.",
  },

  // =========================================================================
  // B. WEBSITES & APPLICATIONS
  // =========================================================================
  {
    slug: "time-and-tide",
    order: 8,
    category: "web",
    categoryLabel: "Websites & Applications",
    title: "Time and Tide",
    shortTitle: "Time and Tide",
    summary:
      "A premium fashion-watch website concept for the Bangladesh market with a dark editorial presentation.",
    details:
      "A premium fashion-watch website concept for the Bangladesh market. The experience focuses on presenting watches through a cinematic, editorial shopping interface with a dark visual direction. Development discussions included a scroll-controlled hero experience built from an image sequence.",
    thumbnail: ASSET_MANIFEST.posters.timeAndTide,
    alt: "Poster artwork for Time and Tide watch e-commerce website showing a gold and dark editorial clock face",
    tools: ["Next.js", "React", "Tailwind CSS", "GitHub", "Vercel"],
    liveUrl: "https://t-ime-tide.vercel.app/",
    repoUrl: "https://github.com/Saif-Cipher/TIme-Tide",
    statusLabel: "Concept · Live Deployment",
    artworkNote:
      "Supplied 16:9 project poster artwork — visit the live URL to view the deployed website.",
  },
  {
    slug: "sumeri",
    order: 9,
    category: "web",
    categoryLabel: "Websites & Applications",
    title: "Sumeri",
    shortTitle: "Sumeri",
    summary:
      "A deployed website project included in the personal web portfolio.",
    details:
      "A website project included in Saif Hossain's web portfolio. Its full business purpose, feature set, design contribution, and implementation stack are pending confirmation from the live site and source repository.",
    thumbnail: ASSET_MANIFEST.posters.sumeri,
    alt: "Poster artwork for Sumeri website project featuring a deep navy and orange bezel graphic",
    liveUrl: "https://sumeri.vercel.app/",
    statusLabel: "Live Deployment · Details to verify",
    pendingVerification: [
      "Confirmed business category & purpose",
      "Specific features implemented",
      "Technology stack",
    ],
    artworkNote:
      "Supplied 16:9 project poster artwork. Copy remains conservative pending verification of live site details.",
  },
  {
    slug: "neocut-digital",
    order: 10,
    category: "web",
    categoryLabel: "Websites & Applications",
    title: "NeoCut Digital",
    shortTitle: "NeoCut Digital",
    summary:
      "A website for NeoCut Digital, a creative video and content agency with a navy-based visual identity.",
    details:
      "A digital presence for NeoCut Digital, a creative video and content agency whose service areas include AI explanation videos, cinematic edits, kids' animation, promotional videos, and branding videos. The visual identity uses a premium navy-based direction.",
    thumbnail: ASSET_MANIFEST.posters.neocutDigital,
    alt: "Poster artwork for NeoCut Digital creative agency website featuring navy studio framing",
    liveUrl: "https://neocutdigital.vercel.app/",
    statusLabel: "Live Deployment · Stack to confirm",
    pendingVerification: [
      "Exact website implementation stack",
      "Scope of personal development contribution",
    ],
    artworkNote:
      "Supplied 16:9 project poster artwork — visit the live URL to inspect the website directly.",
  },
  {
    slug: "si-enterprise",
    order: 11,
    category: "web",
    categoryLabel: "Websites & Applications",
    title: "SI Enterprise",
    shortTitle: "SI Enterprise",
    summary:
      "An enterprise application project included in the personal web portfolio.",
    details:
      "An enterprise application included in Saif Hossain's portfolio. Its business purpose, modules, user workflows, technical architecture, and implementation details are pending full verification against the application source.",
    thumbnail: ASSET_MANIFEST.posters.siEnterprise,
    alt: "Poster artwork for SI Enterprise application featuring a dark emerald modular interface illustration",
    liveUrl: "https://sienterprise.vercel.app/",
    statusLabel: "Live Deployment · Details to verify",
    pendingVerification: [
      "Business purpose and modules",
      "User workflows and architecture",
      "Technology stack",
    ],
    artworkNote:
      "Supplied 16:9 project poster artwork. Copy remains conservative pending verification of the application source.",
  },

  // =========================================================================
  // C. VIDEO & CREATIVE PRODUCTION
  // =========================================================================
  {
    slug: "freelance-video-editing",
    order: 12,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "Freelance Video Editing",
    shortTitle: "Freelance Video Editing",
    summary:
      "Post-production and editing across promotional content, brand videos, product edits, explainers, and cinematic cuts.",
    details:
      "Freelance video-editing work covering promotional content, brand videos, product-focused edits, explainers, cinematic edits, and social-media content. Work combines traditional editing and post-production with AI-assisted visual production where useful.",
    thumbnail: ASSET_MANIFEST.posters.freelanceVideoEditing,
    alt: "Poster artwork for Freelance Video Editing showing a stylized red playhead timeline cut",
    tools: [
      "Adobe Premiere Pro",
      "Adobe After Effects",
      "CapCut",
      "Filmora",
    ],
    statusLabel: "Freelance Practice",
    artworkNote:
      "Supplied 16:9 category poster artwork — individual video reels to be added when cleared for public sharing.",
  },
  {
    slug: "brand-promotional-videos",
    order: 13,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "Brand Promotional Videos",
    shortTitle: "Brand Promo Videos",
    summary:
      "Short-form visual storytelling and marketing-oriented edits presenting brand identity, products, and services.",
    details:
      "Promotional video production for businesses and brands, focused on presenting products, services, and brand identity through short-form visual storytelling and marketing-oriented editing. Documented example: a promotional video for Square Feet, a turf company.",
    thumbnail: ASSET_MANIFEST.posters.brandPromotionalVideos,
    alt: "Light editorial poster artwork for Brand Promotional Videos depicting a green pitch diagram",
    lightPoster: true,
    statusLabel: "Creative Category",
    contextNote: "Documented example: promotional video for Square Feet (turf company).",
    artworkNote:
      "Supplied 16:9 category poster artwork.",
  },
  {
    slug: "ai-explainer-videos",
    order: 14,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "AI Explainer Videos",
    shortTitle: "AI Explainer Videos",
    summary:
      "Explainer-style video production using AI-assisted visuals and editing to communicate ideas clearly.",
    details:
      "Explainer-style videos using AI-assisted visuals and editing to communicate concepts, products, or services in a clear visual format.",
    thumbnail: ASSET_MANIFEST.posters.aiExplainerVideos,
    alt: "Poster artwork for AI Explainer Videos showing magenta geometric prism synthesis",
    statusLabel: "Creative Category",
    artworkNote: "Supplied 16:9 category poster artwork.",
  },
  {
    slug: "cinematic-video-edits",
    order: 15,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "Cinematic Video Edits",
    shortTitle: "Cinematic Video Edits",
    summary:
      "Visual pacing, shot selection, transitions, and color treatment crafted for storytelling and promotional work.",
    details:
      "Cinematic editing focused on pacing, shot selection, transitions, color treatment, and polished visual presentation for promotional or storytelling content.",
    thumbnail: ASSET_MANIFEST.posters.cinematicVideoEdits,
    alt: "Poster artwork for Cinematic Video Edits with serif typography over an amber radial frame reticle",
    statusLabel: "Creative Category",
    artworkNote: "Supplied 16:9 category poster artwork.",
  },
  {
    slug: "kids-animation-cartoon-videos",
    order: 16,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "Kids' Animation & Cartoon Videos",
    shortTitle: "Kids' Animation & Cartoons",
    summary:
      "Children-oriented animated content featuring cartoon visuals and character-based storytelling.",
    details:
      "Animated video production for children-oriented content, combining playful cartoon visuals and character-based storytelling.",
    thumbnail: ASSET_MANIFEST.posters.kidsAnimationCartoons,
    alt: "Cream poster artwork for Kids' Animation and Cartoon Videos with navy and orange geometric character art",
    lightPoster: true,
    statusLabel: "Creative Category",
    artworkNote: "Supplied 16:9 category poster artwork.",
  },
  {
    slug: "medical-explainer-3d-visuals",
    order: 17,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "Medical Explainer & 3D Visualization Videos",
    shortTitle: "Medical Explainer & 3D",
    summary:
      "Medical and educational explainer concepts exploring hand-drawn clarity and realistic 3D visualization.",
    details:
      "Medical and educational explainer-video concepts using visual storytelling. Approaches explored include hand-drawn-style visuals and realistic 3D visualization.",
    thumbnail: ASSET_MANIFEST.posters.medicalExplainer3d,
    alt: "Poster artwork for Medical Explainer and 3D Visualization Videos displaying a teal DNA double helix diagram",
    statusLabel: "Concept & R&D",
    artworkNote:
      "Supplied 16:9 concept poster artwork — presented strictly as concept/R&D, not a completed client deliverable.",
  },
  {
    slug: "product-promotion-videos",
    order: 18,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "Product Promotion Videos",
    shortTitle: "Product Promo Videos",
    summary:
      "Product-focused promotional content highlighting features, presentation, and brand value.",
    details:
      "Product-focused promotional content designed to highlight product features, presentation, and brand value through edited or AI-assisted video.",
    thumbnail: ASSET_MANIFEST.posters.productPromotionVideos,
    alt: "Poster artwork for Product Promotion Videos showing a spotlighted geometric cube plinth",
    statusLabel: "Creative Category",
    artworkNote: "Supplied 16:9 category poster artwork.",
  },
  {
    slug: "autolinium-social-promo-videos",
    order: 19,
    category: "video",
    categoryLabel: "Video & Creative Production",
    title: "Autolinium Social Media & Promotional Videos",
    shortTitle: "Autolinium Social & Promo",
    summary:
      "Marketing and promotional video content created in the Autolinium Ltd. internship context.",
    details:
      "Marketing and promotional video content created in the Autolinium Ltd. work context to support social media and product-related communication. Presented as internship contribution rather than independent product ownership.",
    thumbnail: ASSET_MANIFEST.posters.autoliniumSocialPromo,
    alt: "Poster artwork for Autolinium Social Media and Promotional Videos featuring red diagonal energy and 9:16 reel frames",
    statusLabel: "Internship Context · Autolinium Ltd.",
    contextNote:
      "Created as part of internship contributions at Autolinium Ltd., Chattogram.",
    artworkNote: "Supplied 16:9 category poster artwork.",
  },
];

export const AUTOMATION_PROJECTS = PROJECTS.filter((p) => p.category === "automation");
export const WEB_PROJECTS = PROJECTS.filter((p) => p.category === "web");
export const VIDEO_PROJECTS = PROJECTS.filter((p) => p.category === "video");

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
