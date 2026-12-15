import { cn } from "@/lib/utils";

type Chip = { name: string; color: string };

export function FlavorChips({
  notes,
  className,
  size = "md",
}: {
  notes: Chip[];
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {notes.map((note) => (
        <li
          key={note.name}
          className={cn(
            "bg-bean-50 text-bean-600 ring-bean-900/8 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ring-1 ring-inset",
            size === "sm" ? "text-[0.68rem]" : "text-xs",
          )}
          style={{ backgroundColor: `${note.color}12` }}
        >
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: note.color }}
            aria-hidden="true"
          />
          {note.name}
        </li>
      ))}
    </ul>
  );
}
