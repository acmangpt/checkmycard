import { cn } from "@/lib/cn";
import type { Side } from "@/lib/card-store";

export function SideTabs({
  side,
  onChange,
  compact = false,
}: {
  side: Side;
  onChange: (side: Side) => void;
  compact?: boolean;
}) {
  return (
    <div role="tablist" aria-label="Card side" className={cn("grid grid-cols-2 rounded-lg bg-surface-2", compact ? "gap-px p-px" : "gap-1 rounded-xl p-1")}>
      {(["front", "back"] as const).map((item) => {
        const selected = side === item;
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={selected}
            className={cn(
              "rounded-md font-semibold transition-colors",
              compact ? "h-7 px-0.5 text-[11px] leading-none" : "h-11 rounded-lg text-sm",
              selected ? "bg-primary text-bg" : "text-muted",
            )}
            onClick={() => onChange(item)}
          >
            {item === "front" ? "Front" : "Back"}
          </button>
        );
      })}
    </div>
  );
}
