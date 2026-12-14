import { guideBounds, type Band, type Edge, type Guides } from "@/lib/centering";
import { cn } from "@/lib/cn";

export const GUIDE_EDGES: Edge[] = ["top", "bottom", "left", "right"];

const EDGE_LABEL: Record<Edge, string> = {
  top: "Top",
  bottom: "Bottom",
  left: "Left",
  right: "Right",
};

type GuidedEdgeProps = {
  edge: Edge;
  band: Band;
  locked: Edge[];
  outer: Guides;
  inner: Guides;
  onEdge: (edge: Edge) => void;
  onBand: (band: Band) => void;
  onMove: (band: Band, edge: Edge, value: number) => void;
  onLockNext: () => void;
  onFree: () => void;
};

export function GuidedEdge({
  edge,
  band,
  locked,
  outer,
  inner,
  onEdge,
  onBand,
  onMove,
  onLockNext,
  onFree,
}: GuidedEdgeProps) {
  const bounds = guideBounds(band, edge, outer, inner);
  const value = (band === "outer" ? outer : inner)[edge];
  const shown = Math.round(value * 10) / 10;
  const last = edge === "right";
  const done = last && locked.includes(edge);

  function nudge(delta: number) {
    onMove(band, edge, Math.round((value + delta) * 10) / 10);
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">Guided edges</p>
        <button type="button" className="h-9 px-2 text-sm font-semibold text-primary" onClick={onFree}>
          Free mode
        </button>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-bg"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={locked.length}
        aria-label="Sides locked"
      >
        <div className="h-full bg-primary" style={{ width: `${(locked.length / 4) * 100}%` }} />
      </div>
      <p className="mt-1 text-xs text-muted">{locked.length} of 4 sides locked</p>
      <div className="mt-2 grid grid-cols-4 gap-1">
        {GUIDE_EDGES.map((item) => {
          const current = item === edge;
          const isLocked = locked.includes(item);
          return (
            <button
              key={item}
              type="button"
              aria-current={current ? "step" : undefined}
              className={cn(
                "h-10 rounded-lg text-sm font-semibold",
                current && isLocked && "bg-primary text-bg ring-2 ring-primary ring-offset-2 ring-offset-surface",
                current && !isLocked && "bg-primary text-bg",
                !current && isLocked && "border border-primary text-primary",
                !current && !isLocked && "border border-border bg-surface-2 text-fg",
              )}
              onClick={() => onEdge(item)}
            >
              {EDGE_LABEL[item]}
            </button>
          );
        })}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Which line">
        {(["outer", "inner"] as const).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={band === item}
            className={cn(
              "h-10 rounded-lg text-sm font-semibold",
              band === item ? "bg-primary text-bg" : "border border-border bg-surface-2",
            )}
            onClick={() => onBand(item)}
          >
            {item === "outer" ? "Outer" : "Inner"}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-lg border border-border text-lg" aria-label={`Decrease ${EDGE_LABEL[edge]} ${band}`} onClick={() => nudge(-0.1)}>
          −
        </button>
        <input
          className="grade-slider min-w-0 flex-1"
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={0.1}
          value={Math.min(bounds.max, Math.max(bounds.min, shown))}
          aria-label={`${EDGE_LABEL[edge]} ${band === "outer" ? "card edge" : "print border"}`}
          onChange={(event) => onMove(band, edge, Number(event.target.value))}
        />
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-lg border border-border text-lg" aria-label={`Increase ${EDGE_LABEL[edge]} ${band}`} onClick={() => nudge(0.1)}>
          +
        </button>
        <span className="w-14 text-right font-mono text-sm tabular-nums">{shown.toFixed(1)}%</span>
      </div>
      <button
        type="button"
        className="mt-3 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-bg disabled:opacity-40"
        disabled={done}
        onClick={onLockNext}
      >
        {done ? "All sides locked" : last ? "Lock side" : "Lock & Next"}
      </button>
    </div>
  );
}
