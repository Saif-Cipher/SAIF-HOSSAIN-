import { Navbar } from "@/components/navigation/Navbar";
import { CustomCursor } from "@/components/shared/CustomCursor";
import { CompanionRobot } from "@/components/shared/CompanionRobot";
import { CinematicHero } from "@/components/hero/CinematicHero";
import { IntroSection } from "@/components/introduction/IntroSection";
import { AboutSection } from "@/components/about/AboutSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { SelectedWorkSection } from "@/components/projects/SelectedWorkSection";
import { ExperienceSection } from "@/components/experience/ExperienceSection";
import { ContactSection } from "@/components/contact/ContactSection";

export default function HomePage() {
  return (
    <>
      <CustomCursor />
      <CompanionRobot />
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
