export interface ExperienceEntry {
  company: string;
  location: string;
  role: string;
  period: string;
  periodNote: string;
  summary: string;
  responsibilities: string[];
  tools: string[];
  companyProductsReferenced: string[];
  voiciumContext: {
    title: string;
    description: string;
    tools: string[];
  };
}

/**
 * Only verified employment history from Saif_Hossain_Portfolio_Website_Master_Info.txt.
 * Voicium is kept inside the Autolinium experience context, not added to the
 * 7-item automation project gallery.
 */
export const EXPERIENCE_ENTRIES: ExperienceEntry[] = [
  {
    company: "Autolinium Ltd.",
    location: "Chattogram",
    role: "AI Automation Intern",
    period: "Started 1 December 2025",
    periodNote: "Exact end date & final duration to be verified",
    summary:
      "Worked across AI workflow initiatives and creative marketing deliverables at Autolinium Ltd., gaining practical exposure to voice-agent automation, workflow integrations, and product-focused content production.",
    responsibilities: [
      "Worked around AI automation and workflow-related projects.",
      "Contributed to the Voicium AI voice-agent workflow context.",
      "Worked with tools associated with voice-agent automation including n8n, Vapi, Twilio, Google Sheets, and Airtable.",
      "Created marketing and promotional video content for company communication.",
      "Contributed to branding and creative content tasks.",
      "Worked on scripts, SEO-oriented blog content, carousel content, and product-related documentation.",
    ],
    tools: ["n8n", "Vapi", "Twilio", "Google Sheets", "Airtable"],
    companyProductsReferenced: ["Voicium", "SUPPLYWEAVE", "AUTOPOS", "FlexQuiz"],
    voiciumContext: {
      title: "Voicium — Related Work Context",
      description:
        "An AI voice-agent workflow discussed in connection with Autolinium Ltd. The workflow connected a Vapi voice agent with n8n and telephony/data tools such as Twilio, Google Sheets, and Airtable to support automated business calls, lead qualification, and passing lead information into structured records.",
      tools: ["Vapi", "n8n", "Twilio", "Google Sheets", "Airtable"],
    },
  },
];
