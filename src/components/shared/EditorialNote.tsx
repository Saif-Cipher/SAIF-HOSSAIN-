import { cn } from "@/lib/utils";

interface EditorialNoteProps {
  children: React.ReactNode;
  className?: string;
}

export function EditorialNote({ children, className }: EditorialNoteProps) {
  return (
    <span
      className={cn(
        "type-hand inline-block -rotate-2 text-[clamp(1.2rem,1rem+0.5vw,1.65rem)] leading-tight text-accent",
        className
      )}
    >
      {children}
    </span>
  );
}
