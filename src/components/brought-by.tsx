import { cn } from "@/lib/cn";

export function BroughtBy({ hidden }: { hidden: boolean }) {
  return (
    <footer
      className={cn(
        "shrink-0 overflow-hidden border-t border-border bg-surface text-center transition-[max-height,opacity,padding] duration-200",
        hidden ? "max-h-0 border-0 py-0 opacity-0" : "safe-bottom max-h-16 border-border opacity-100",
      )}
      aria-hidden={hidden}
    >
      <p className="px-4 py-1.5 text-xs text-muted">
        Brought to you by <span className="font-semibold text-fg">acmansportscard</span>
      </p>
    </footer>
  );
}
