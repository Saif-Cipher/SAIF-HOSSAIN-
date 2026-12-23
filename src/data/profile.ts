export interface ProfileLink {
  label: string;
  href: string;
  note?: string;
}

export const PROFILE = {
  name: "Saif Hossain",
  firstName: "Saif",
  lastName: "Hossain",
  monogram: "SH",
  positioning:
    "AI Automation Specialist · AI Workflow Engineer · AI Content Systems Developer",
  positioningItems: [
    "AI Automation Specialist",
    "AI Workflow Engineer",
    "AI Content Systems Developer",
  ],
  headline:
    "I build AI-powered workflows, automation systems, and digital experiences.",
  supportingStatement:
    "I work across AI automation, workflow engineering, web development, and creative production — turning ideas and repetitive processes into practical digital systems and engaging visual content.",
  aboutFirstPerson:
    "I'm Saif Hossain, an AI Automation Specialist and creative technology practitioner. I build connected workflows, AI-powered systems, and web experiences, while also producing video content for brands and digital platforms. My work sits at the intersection of automation, technology, and visual storytelling.",
  aboutDetails:
    "My technical focus centers on connecting AI models with business tools, designing automated workflows, building voice-agent experiences, and creating systems that reduce repetitive manual work. Alongside systems work, I produce promotional videos, cinematic edits, explainers, product visuals, and AI-assisted storytelling.",
  specializations: [
    {
      index: "01",
      title: "AI & Workflow Automation",
      items: [
        "AI agent workflows",
        "Business process automation",
        "Human-in-the-loop workflow design",
        "RAG orchestration concepts",
        "Lead generation & outreach workflows",
        "Social media & content publishing systems",
      ],
    },
    {
      index: "02",
      title: "Voice AI",
      items: [
        "AI voice-agent workflows",
        "Voice-based lead qualification",
        "Telephony integrations",
        "Automated call workflows",
      ],
    },
    {
      index: "03",
      title: "Web & Application Development",
      items: [
        "Website development",
        "Responsive web interfaces",
        "Interactive website experiences",
        "AI-assisted application prototyping",
        "Front-end development & deployment",
      ],
    },
    {
      index: "04",
      title: "Creative Production",
      items: [
        "Freelance video editing",
        "Brand & product promotional videos",
        "Cinematic edits",
        "AI explainer videos",
        "Kids' animation & educational concepts",
        "AI-assisted video production",
      ],
    },
  ],
  verifiedLinks: [
    {
      label: "Live Portfolio",
      href: "https://saifportfolio-nine.vercel.app/",
      note: "Vercel deployment",
    },
    {
      label: "GitHub — Time and Tide",
      href: "https://github.com/Saif-Cipher/TIme-Tide",
      note: "Public repository",
    },
    {
      label: "Time and Tide",
      href: "https://t-ime-tide.vercel.app/",
      note: "Watch e-commerce concept",
    },
    {
      label: "NeoCut Digital",
      href: "https://neocutdigital.vercel.app/",
      note: "Creative agency website",
    },
    {
      label: "Sumeri",
      href: "https://sumeri.vercel.app/",
      note: "Website project",
    },
    {
      label: "SI Enterprise",
      href: "https://sienterprise.vercel.app/",
      note: "Enterprise application",
    },
  ] satisfies ProfileLink[],
  // Direct email / phone / LinkedIn are intentionally omitted because they are
  // not confirmed in the supplied reference TXT files.
  contactEmail: null as string | null,
  location: "Chattogram, Bangladesh",
} as const;
