import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Guides } from "@/lib/centering";
import { flattenPhoto, type Point } from "@/lib/perspective";
import { cn } from "@/lib/cn";

const COLORS = [
  { id: "white", label: "White", stroke: "#ffffff" },
  { id: "teal", label: "Teal", stroke: "#2dd4bf" },
  { id: "black", label: "Black", stroke: "#111111" },
] as const;

const LOUPE = 148;
const NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];

type LoupeState = { left: number; top: number; index: number; x: number; y: number };

type PerspectiveToolProps = {
  url: string;
  width: number;
  height: number;
  initial: Guides;
  onCancel: () => void;
  onApply: (image: { url: string; width: number; height: number }) => void;
};

export function PerspectiveTool({ url, width, height, initial, onCancel, onApply }: PerspectiveToolProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const [corners, setCorners] = useState<Point[]>([
    { x: initial.left, y: initial.top },
    { x: initial.right, y: initial.top },
    { x: initial.right, y: initial.bottom },
    { x: initial.left, y: initial.bottom },
  ]);
  const [box, setBox] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [grid, setGrid] = useState(true);
  const [color, setColor] = useState<(typeof COLORS)[number]["id"]>("white");
  const [intensity, setIntensity] = useState(75);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loupe, setLoupe] = useState<LoupeState | null>(null);
  const stroke = COLORS.find((item) => item.id === color)?.stroke ?? "#ffffff";

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      const scale = Math.min(rect.width / width, rect.height / height);
      const w = width * scale;
      const h = height * scale;
      setBox({ x: (rect.width - w) / 2, y: (rect.height - h) / 2, w, h });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [width, height]);

  function localPoint(event: PointerEvent<HTMLDivElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function placeLoupe(index: number, xPct: number, yPct: number) {
    const stage = stageRef.current?.getBoundingClientRect();
    if (!stage || !box.w || !box.h) return;
    const handleX = box.x + (xPct / 100) * box.w;
    const handleY = box.y + (yPct / 100) * box.h;
    const boxH = LOUPE + 20;
    let left = handleX - LOUPE / 2;
    let top = handleY - boxH - 28;
    if (top < 8) top = handleY + 36;
    left = Math.min(Math.max(8, left), Math.max(8, stage.width - LOUPE - 8));
    top = Math.min(Math.max(8, top), Math.max(8, stage.height - boxH - 8));
    setLoupe({ left, top, index, x: xPct, y: yPct });
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!box.w || !box.h) return;
    const point = localPoint(event);
    let best = -1;
    let bestDistance = 36;
    corners.forEach((corner, index) => {
      const x = box.x + (corner.x / 100) * box.w;
      const y = box.y + (corner.y / 100) * box.h;
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < bestDistance) {
        best = index;
        bestDistance = distance;
      }
    });
    if (best < 0) return;
    drag.current = best;
    event.currentTarget.setPointerCapture(event.pointerId);
    const corner = corners[best];
    placeLoupe(best, corner.x, corner.y);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const index = drag.current;
    if (index == null || !box.w || !box.h) return;
    const point = localPoint(event);
    const x = Math.min(100, Math.max(0, ((point.x - box.x) / box.w) * 100));
    const y = Math.min(100, Math.max(0, ((point.y - box.y) / box.h) * 100));
    setCorners((current) => current.map((corner, cornerIndex) => (cornerIndex === index ? { x, y } : corner)));
    placeLoupe(index, x, y);
  }

  function onPointerUp() {
    drag.current = null;
    setLoupe(null);
  }

  async function apply() {
    setBusy(true);
    setError(null);
    try {
      onApply(await flattenPhoto(url, corners, width, height));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't flatten that photo.");
      setBusy(false);
    }
  }

  const points = corners.map((corner) => `${corner.x},${corner.y}`).join(" ");

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-bg">
      <header className="safe-top flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="text-lg font-semibold">Correct perspective</h2>
        <button type="button" className="h-11 rounded-lg px-3 text-sm font-semibold" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </header>
      <div
        ref={stageRef}
        className="relative min-h-0 flex-1 touch-none bg-[#10161c]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img
          src={url}
          alt=""
          className="pointer-events-none absolute max-h-none max-w-none"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
          draggable={false}
        />
        {box.w > 0 ? (
          <svg
            className="pointer-events-none absolute"
            style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <clipPath id="perspective-quad">
                <polygon points={points} />
              </clipPath>
            </defs>
            {grid ? (
              <g clipPath="url(#perspective-quad)" stroke={stroke} strokeWidth="0.35" opacity={intensity / 100}>
                {Array.from({ length: 7 }, (_, index) => (
                  <line key={`v${index}`} x1={(index + 1) * 12.5} y1="0" x2={(index + 1) * 12.5} y2="100" />
                ))}
                {Array.from({ length: 9 }, (_, index) => (
                  <line key={`h${index}`} x1="0" y1={(index + 1) * 10} x2="100" y2={(index + 1) * 10} />
                ))}
              </g>
            ) : null}
            <polygon points={points} fill="none" stroke="#2dd4bf" strokeWidth="0.7" />
          </svg>
        ) : null}
        {corners.map((corner, index) => (
          <span
            key={index}
            className="pointer-events-none absolute size-11 -translate-x-1/2 -translate-y-1/2"
            style={{ left: box.x + (corner.x / 100) * box.w, top: box.y + (corner.y / 100) * box.h }}
          >
            <span className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-primary bg-white shadow" />
          </span>
        ))}
        {loupe ? <CornerLoupe url={url} width={width} height={height} corners={corners} state={loupe} /> : null}
      </div>
      <div className="safe-bottom shrink-0 border-t border-border bg-surface px-4 py-3">
        <p className="text-sm text-muted">Drag each corner onto a corner of the card. A magnifier stays above your finger.</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold">Grid overlay</span>
          <button
            type="button"
            role="switch"
            aria-checked={grid}
            className={cn("h-8 w-14 rounded-full p-1", grid ? "bg-primary" : "bg-surface-2")}
            onClick={() => setGrid((on) => !on)}
          >
            <span className={cn("block size-6 rounded-full bg-white transition-transform", grid ? "translate-x-6" : "translate-x-0")} />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <label className="text-sm font-semibold" htmlFor="grid-color">
            Grid color
          </label>
          <select
            id="grid-color"
            className="h-11 rounded-lg border border-border bg-bg px-3 text-sm"
            value={color}
            onChange={(event) => setColor(event.target.value as (typeof COLORS)[number]["id"])}
          >
            {COLORS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <label className="mt-3 block">
          <span className="flex items-baseline justify-between text-sm font-semibold">
            Grid intensity
            <span className="font-mono text-muted tabular-nums">{intensity}%</span>
          </span>
          <input
            className="grade-slider"
            type="range"
            min={10}
            max={100}
            step={5}
            value={intensity}
            aria-label="Grid intensity"
            onChange={(event) => setIntensity(Number(event.target.value))}
          />
        </label>
        {error ? <p className="mt-2 text-sm text-warn">{error}</p> : null}
        <button
          type="button"
          className="mt-3 h-12 w-full rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40"
          disabled={busy}
          onClick={() => void apply()}
        >
          {busy ? "Flattening…" : "Apply"}
        </button>
      </div>
    </div>
  );
}

function CornerLoupe({
  url,
  width,
  height,
  corners,
  state,
}: {
  url: string;
  width: number;
  height: number;
  corners: Point[];
  state: LoupeState;
}) {
  const crop = Math.max(48, width * 0.12);
  const scale = LOUPE / crop;
  const focusX = (state.x / 100) * width;
  const focusY = (state.y / 100) * height;
  const here = corners[state.index];
  const prev = corners[(state.index + 3) % 4];
  const next = corners[(state.index + 1) % 4];
  const toPx = (point: Point) => `${(point.x / 100) * width},${(point.y / 100) * height}`;
  return (
    <div className="pointer-events-none absolute z-30" style={{ left: state.left, top: state.top, width: LOUPE }}>
      <div className="flex h-5 items-center justify-center font-mono text-xs text-primary">{NAMES[state.index]}</div>
      <div className="loupe-shadow relative overflow-hidden rounded-full border-2 border-primary bg-bg" style={{ height: LOUPE }}>
        <img
          src={url}
          alt=""
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            width: width * scale,
            height: height * scale,
            left: LOUPE / 2 - focusX * scale,
            top: LOUPE / 2 - focusY * scale,
          }}
        />
        <svg className="absolute inset-0 h-full w-full" viewBox={`${focusX - crop / 2} ${focusY - crop / 2} ${crop} ${crop}`}>
          <polyline points={`${toPx(prev)} ${toPx(here)} ${toPx(next)}`} fill="none" stroke="#2dd4bf" strokeWidth={Math.max(1.5, crop / 70)} />
        </svg>
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-primary" />
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-primary" />
      </div>
    </div>
  );
}
