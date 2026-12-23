export interface SkillItem {
  name: string;
  /** Optional `simple-icons` export key (verified against simple-icons v14) */
  iconKey?: string;
}

export interface SkillGroup {
  category: string;
  index: string;
  items: SkillItem[];
}

/**
 * Grouped strictly from skills listed in Saif_Hossain_Portfolio_Website_Master_Info.txt.
 * No fabricated proficiency scores, ratings, or progress bars are included.
 */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: "01",
    category: "Frontend",
    items: [
      { name: "HTML", iconKey: "siHtml5" },
      { name: "CSS", iconKey: "siCss" },
      { name: "JavaScript", iconKey: "siJavascript" },
      { name: "React", iconKey: "siReact" },
      { name: "Next.js", iconKey: "siNextdotjs" },
      { name: "Tailwind CSS", iconKey: "siTailwindcss" },
    ],
  },
  {
    index: "02",
    category: "Backend & Development",
    items: [
      { name: "Node.js", iconKey: "siNodedotjs" },
      { name: "Git", iconKey: "siGit" },
      { name: "GitHub", iconKey: "siGithub" },
      { name: "Vercel", iconKey: "siVercel" },
    ],
  },
  {
    index: "03",
    category: "Database & Integrations",
    items: [
      { name: "Supabase", iconKey: "siSupabase" },
      { name: "Airtable", iconKey: "siAirtable" },
      { name: "Google Sheets", iconKey: "siGooglesheets" },
      { name: "Google Workspace" },
      { name: "Notion", iconKey: "siNotion" },
      { name: "Twilio" },
    ],
  },
  {
    index: "04",
    category: "AI & Automation",
    items: [
      { name: "n8n", iconKey: "siN8n" },
      { name: "Make.com", iconKey: "siMake" },
      { name: "Zapier", iconKey: "siZapier" },
      { name: "Vapi" },
      { name: "ChatGPT / API", iconKey: "siOpenai" },
      { name: "Claude", iconKey: "siAnthropic" },
      { name: "Gemini", iconKey: "siGooglegemini" },
      { name: "Ollama", iconKey: "siOllama" },
      { name: "LlamaParse" },
      { name: "Pydantic", iconKey: "siPydantic" },
    ],
  },
  {
    index: "05",
    category: "AI Creative Tools",
    items: [
      { name: "Veo 3" },
      { name: "Nano Banana" },
      { name: "Kling" },
      { name: "Runway" },
      { name: "Midjourney" },
      { name: "Sora" },
      { name: "Pika" },
      { name: "ElevenLabs", iconKey: "siElevenlabs" },
    ],
  },
  {
    index: "06",
    category: "Creative Software",
    items: [
      { name: "Adobe Premiere Pro" },
      { name: "Adobe After Effects" },
      { name: "CapCut" },
      { name: "Filmora" },
      { name: "Canva Pro" },
    ],
  },
];
