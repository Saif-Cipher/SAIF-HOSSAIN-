import {
  siAirtable,
  siAnthropic,
  siCss,
  siElevenlabs,
  siGit,
  siGithub,
  siGooglegemini,
  siGooglesheets,
  siHtml5,
  siJavascript,
  siMake,
  siN8n,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siOllama,
  siOpenai,
  siPydantic,
  siReact,
  siSupabase,
  siTailwindcss,
  siVercel,
  siZapier,
  type SimpleIcon,
} from "simple-icons";

const ICON_MAP: Record<string, SimpleIcon> = {
  siAirtable,
  siAnthropic,
  siCss,
  siElevenlabs,
  siGit,
  siGithub,
  siGooglegemini,
  siGooglesheets,
  siHtml5,
  siJavascript,
  siMake,
  siN8n,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siOllama,
  siOpenai,
  siPydantic,
  siReact,
  siSupabase,
  siTailwindcss,
  siVercel,
  siZapier,
};

interface SkillIconProps {
  iconKey?: string;
  className?: string;
}

export function SkillIcon({ iconKey, className = "h-4 w-4 shrink-0" }: SkillIconProps) {
  const icon = iconKey ? ICON_MAP[iconKey] : undefined;
  if (!icon) {
    return (
      <span
        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70"
        aria-hidden="true"
      />
    );
  }

  return (
    <svg
      role="presentation"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d={icon.path} />
    </svg>
  );
}
