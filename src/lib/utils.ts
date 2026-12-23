export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatIndex(index: number, total: number): string {
  return `${String(index).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}
