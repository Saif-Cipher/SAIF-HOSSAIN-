import { Navbar } from "@/components/navigation/Navbar";
import { CinematicHero } from "@/components/hero/CinematicHero";
import { IntroSection } from "@/components/introduction/IntroSection";
import { SelectedWorkSection } from "@/components/projects/SelectedWorkSection";
import { AboutSection } from "@/components/about/AboutSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { ExperienceSection } from "@/components/experience/ExperienceSection";
import { ContactSection } from "@/components/contact/ContactSection";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <CinematicHero />
        <IntroSection />
        <SelectedWorkSection />
        <AboutSection />
        <SkillsSection />
        <ExperienceSection />
      </main>
      <ContactSection />
    </>
  );
}
