import dynamic from "next/dynamic";
import { Navbar } from "@/components/navigation/Navbar";
import { DeferredCompanionRobot } from "@/components/shared/DeferredCompanionRobot";
import { CinematicHero } from "@/components/hero/CinematicHero";
import { IntroSection } from "@/components/introduction/IntroSection";
import { PROFILE } from "@/data/profile";

const AboutSection = dynamic(() =>
  import("@/components/about/AboutSection").then((m) => m.AboutSection)
);
const SkillsSection = dynamic(() =>
  import("@/components/skills/SkillsSection").then((m) => m.SkillsSection)
);
const SelectedWorkSection = dynamic(() =>
  import("@/components/projects/SelectedWorkSection").then(
    (m) => m.SelectedWorkSection
  )
);
const ExperienceSection = dynamic(() =>
  import("@/components/experience/ExperienceSection").then(
    (m) => m.ExperienceSection
  )
);
const ContactSection = dynamic(() =>
  import("@/components/contact/ContactSection").then((m) => m.ContactSection)
);

const SITE_URL = "https://saifportfoliome.vercel.app";

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PROFILE.name,
      givenName: PROFILE.firstName,
      familyName: PROFILE.lastName,
      url: SITE_URL,
      image: `${SITE_URL}/images/saif-portrait.jpg`,
      ...(PROFILE.contactEmail ? { email: `mailto:${PROFILE.contactEmail}` } : {}),
      jobTitle: PROFILE.positioning,
      description: PROFILE.headline,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Chattogram",
        addressCountry: "BD",
      },
      worksFor: {
        "@type": "Organization",
        name: "Autolinium Ltd.",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "University of Chittagong",
      },
      sameAs: [
        "https://www.linkedin.com/in/saif-hossain-845525380",
        "https://instagram.com/rig_and_code",
        "https://github.com/Saif-Cipher/TIme-Tide",
      ],
      knowsAbout: [
        "AI Automation",
        "Workflow Engineering",
        "Voice AI",
        "n8n",
        "Vapi",
        "Next.js",
        "React",
        "Web Development",
        "Video Production",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: `${PROFILE.name} — Portfolio`,
      description: PROFILE.headline,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: SITE_URL,
      name: `${PROFILE.name} — ${PROFILE.positioning}`,
      mainEntity: { "@id": `${SITE_URL}/#person` },
      isPartOf: { "@id": `${SITE_URL}/#website` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/saif-portrait.jpg`,
      },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(HOME_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      <DeferredCompanionRobot />
      <Navbar />
      <main id="main-content">
        <CinematicHero />
        <IntroSection />
        <AboutSection />
        <SkillsSection />
        <SelectedWorkSection />
        <ExperienceSection />
      </main>
      <ContactSection />
    </>
  );
}
