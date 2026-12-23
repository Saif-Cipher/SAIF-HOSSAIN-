export interface ExperienceEntry {
  yearMark: string;
  company: string;
  location: string;
  role: string;
  period: string;
  summary: string;
  responsibilities: string[];
  tools: string[];
}

/**
 * Verified work history updated from Saif Hossain's CV + master reference.
 * Unconfirmed percentages/volume stats are omitted until explicitly verified.
 * Voicium context block removed per user feedback.
 */
export const EXPERIENCE_ENTRIES: ExperienceEntry[] = [
  {
    yearMark: "2025–26",
    company: "Autolinium Ltd.",
    location: "Remote",
    role: "AI Automation Intern",
    period: "Dec 2025 – Apr 2026",
    summary:
      "Worked across AI workflow initiatives, voice-agent automation, and creative marketing deliverables at Autolinium Ltd.",
    responsibilities: [
      "Built n8n workflows streamlining manual handoffs and connecting internal tools.",
      "Worked with voice-agent automation tooling including Vapi, Twilio, Google Sheets, and Airtable.",
      "Created marketing and promotional video content for social media and product communication.",
      "Contributed to scripts, SEO-oriented blog content, carousel content, and product documentation.",
    ],
    tools: ["n8n", "Vapi", "Twilio", "Google Sheets", "Airtable"],
  },
  {
    yearMark: "2024",
    company: "Skillseraa & Univ. of Dhaka",
    location: "Part-time",
    role: "AI Instructor — Generative AI for Academics",
    period: "2024",
    summary:
      "Taught practical generative AI workflows tailored to university students and faculty.",
    responsibilities: [
      "Delivered instruction on prompt engineering, text-to-video creation, and AI academic workflows.",
    ],
    tools: ["Prompt Engineering", "Generative AI", "Text-to-Video"],
  },
  {
    yearMark: "2023–Now",
    company: "@rig_and_code",
    location: "Instagram",
    role: "Content Creator & Channel Manager",
    period: "2023 – Present",
    summary:
      "Independent short-form tech and AI channel focused on structured scripting and retention editing.",
    responsibilities: [
      "Produce hook-first 15–60s Reels on tech and AI tools, refining formats and CTAs from retention analytics.",
    ],
    tools: ["Reels", "Scriptwriting", "Retention Analytics", "AI Tools"],
  },
  {
    yearMark: "2022–Now",
    company: "Freelance",
    location: "Remote",
    role: "AI Commercial Content Developer",
    period: "2022 – Present",
    summary:
      "Commercial video production and AI-assisted content workflows for SaaS, e-commerce, and real estate brands.",
    responsibilities: [
      "Produced commercial videos, ads, Reels, and Shorts using Adobe Premiere Pro and After Effects.",
      "Integrated AI video tools (Veo, Kling, Runway, Midjourney, Sora) across short-form delivery workflows.",
    ],
    tools: ["Premiere Pro", "After Effects", "Veo", "Kling", "Runway", "Midjourney", "Sora"],
  },
];
