import { cn } from "@/lib/cn";
import {
  centeringSplit,
  formatPct,
  LINE_WARNING,
  linesLookWrong,
  splitTone,
  type Guides,
  type Tone,
} from "@/lib/centering";

function toneClass(tone: Tone) {
  if (tone === "good") return "text-primary";
  if (tone === "off") return "text-warn";
  return "text-fg";
}

function markerClass(tone: Tone) {
  if (tone === "off") return "bg-warn";
  return "bg-primary";
}

function SplitRow({
  start,
  end,
  a,
  b,
}: {
  start: string;
  end: string;
  a: number | null;
  b: number | null;
}) {
  const tone = a !== null && b !== null ? splitTone(a, b) : "ok";
  return (
    <div className="flex items-center gap-3">
      <span className="w-4 text-xs font-semibold tracking-widest text-muted">{start}</span>
      <span className={cn("w-20 font-mono text-2xl font-medium tabular-nums", toneClass(tone))}>
        {a === null ? "—" : formatPct(a)}
      </span>
      <div className="relative h-2 flex-1 rounded-full bg-bg">
        <div className="absolute inset-y-0 left-1/2 w-px bg-muted" />
        {a !== null ? (
          <div
            className={cn(
              "absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm",
              markerClass(tone),
            )}
            style={{ left: `${a}%` }}
          />
        ) : null}
      </div>
      <span
        className={cn(
          "w-20 text-right font-mono text-2xl font-medium tabular-nums",
          toneClass(tone),
        )}
      >
        {b === null ? "—" : formatPct(b)}
      </span>
      <span className="w-4 text-right text-xs font-semibold tracking-widest text-muted">{end}</span>
    </div>
  );
}

export function CenteringReadout({ outer, inner }: { outer: Guides; inner: Guides }) {
  const split = centeringSplit(outer, inner);
  if (linesLookWrong(outer, inner)) {
    return (
      <p className="text-sm font-semibold text-cgc" role="alert">
        {LINE_WARNING}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2" aria-label="Centering split">
      <SplitRow start="L" end="R" a={split?.left ?? null} b={split?.right ?? null} />
      <SplitRow start="T" end="B" a={split?.top ?? null} b={split?.bottom ?? null} />
    </div>
  );
}
