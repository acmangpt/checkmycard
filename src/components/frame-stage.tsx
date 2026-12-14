import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import {
  clampGuide,
  edgeLabel,
  type Band,
  type Edge,
  type Guides,
} from "@/lib/centering";
import { cn } from "@/lib/cn";

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 8;
const LOUPE = 148;
const LOUPE_LABEL = 20;
const LINE_HIT = 18;

export type FrameStageHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
};

export type StageView = {
  zoom: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  fitted: boolean;
};

type Point = { x: number; y: number };

type Gesture =
  | { kind: "idle" }
  | { kind: "pan"; id: number; sx: number; sy: number; panX: number; panY: number }
  | { kind: "line"; id: number; band: Band; edge: Edge; origin: number; finger: number }
  | { kind: "pinch"; dist: number; zoom: number; ix: number; iy: number };

type LoupeState = {
  left: number;
  top: number;
  focusX: number;
  focusY: number;
  band: Band;
  edge: Edge;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function clampPan(
  panX: number,
  panY: number,
  zoom: number,
  viewW: number,
  viewH: number,
  fitW: number,
  fitH: number,
) {
  if (zoom <= 1.001) return { x: 0, y: 0 };
  const extra = 36;
  const limX = Math.max(0, (fitW * zoom) / 2 - viewW / 2) + extra;
  const limY = Math.max(0, (fitH * zoom) / 2 - viewH / 2) + extra;
  return { x: clamp(panX, -limX, limX), y: clamp(panY, -limY, limY) };
}

export const FrameStage = forwardRef<FrameStageHandle, {
  url: string;
  width: number;
  height: number;
  outer: Guides;
  inner: Guides;
  onMove: (band: Band, edge: Edge, value: number) => void;
  rotation: number;
  initialZoom?: number;
  focus?: { band: Band; edge: Edge } | null;
  onGesture?: (active: boolean) => void;
  onCanvasDown?: () => void;
  onViewChange?: (view: StageView) => void;
  reliefUrl?: string | null;
  reliefOpacity?: number;
}>(function FrameStage({
  url,
  width: naturalW,
  height: naturalH,
  outer,
  inner,
  onMove,
  rotation,
  initialZoom = 1,
  focus = null,
  onGesture,
  onCanvasDown,
  onViewChange,
  reliefUrl = null,
  reliefOpacity = 0,
}, ref) {
  const viewEl = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(initialZoom);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [loupe, setLoupe] = useState<LoupeState | null>(null);
  const [active, setActive] = useState<{ band: Band; edge: Edge } | null>(null);
  const [cursor, setCursor] = useState("grab");

  const zoomRef = useRef(initialZoom);
  const panRef = useRef({ x: 0, y: 0 });
  const viewState = useRef(view);
  const outerRef = useRef(outer);
  const innerRef = useRef(inner);
  const onMoveRef = useRef(onMove);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture>({ kind: "idle" });
  const raf = useRef(0);
  const mounted = useRef(true);
  const cursorRef = useRef(cursor);
  const onGestureRef = useRef(onGesture);
  const onCanvasDownRef = useRef(onCanvasDown);
  const onViewChangeRef = useRef(onViewChange);
  const busyRef = useRef(false);
  const zoomAtRef = useRef<(clientX: number, clientY: number, factor: number) => void>(() => {});
  const commitRef = useRef<(zoom: number, pan: Point) => void>(() => {});

  viewState.current = view;
  outerRef.current = outer;
  innerRef.current = inner;
  onMoveRef.current = onMove;
  onGestureRef.current = onGesture;
  onCanvasDownRef.current = onCanvasDown;
  onViewChangeRef.current = onViewChange;
  zoomRef.current = zoom;
  panRef.current = pan;

  const fit = fitSize(naturalW, naturalH, view.w, view.h);
  const fitRef = useRef(fit);
  fitRef.current = fit;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  useEffect(() => {
    zoomRef.current = initialZoom;
    panRef.current = { x: 0, y: 0 };
    setZoom(initialZoom);
    setPan({ x: 0, y: 0 });
    setLoupe(null);
    setActive(null);
    gesture.current = { kind: "idle" };
    busyRef.current = false;
    publishView(initialZoom, { x: 0, y: 0 });
  }, [url, initialZoom]);

  useEffect(() => {
    const el = viewEl.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setView({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = viewEl.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const dy =
        event.deltaMode === 1
          ? event.deltaY * 16
          : event.deltaMode === 2
            ? event.deltaY * el.clientHeight
            : event.deltaY;
      zoomAt(event.clientX, event.clientY, Math.exp(-dy * 0.0016));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function screenOf(xPct: number, yPct: number) {
    const { w: viewW, h: viewH } = viewState.current;
    const { w: fitW, h: fitH } = fitRef.current;
    const z = zoomRef.current;
    const p = panRef.current;
    const ix = (xPct / 100) * fitW;
    const iy = (yPct / 100) * fitH;
    return {
      x: viewW / 2 + p.x + (ix - fitW / 2) * z,
      y: viewH / 2 + p.y + (iy - fitH / 2) * z,
    };
  }

  function clientToImage(clientX: number, clientY: number) {
    const rect = viewEl.current?.getBoundingClientRect();
    const { w: viewW, h: viewH } = viewState.current;
    const { w: fitW, h: fitH } = fitRef.current;
    const z = zoomRef.current || 1;
    const p = panRef.current;
    const sx = rect ? clientX - rect.left : 0;
    const sy = rect ? clientY - rect.top : 0;
    return {
      rect,
      sx,
      sy,
      ix: (sx - viewW / 2 - p.x) / z + fitW / 2,
      iy: (sy - viewH / 2 - p.y) / z + fitH / 2,
      fitW,
      fitH,
      viewW,
      viewH,
    };
  }

  function publishView(nextZoom: number, nextPan: Point) {
    onViewChangeRef.current?.({
      zoom: nextZoom,
      canZoomIn: nextZoom < MAX_ZOOM - 0.001,
      canZoomOut: nextZoom > MIN_ZOOM + 0.001,
      fitted: nextZoom <= 1.001 && nextPan.x === 0 && nextPan.y === 0,
    });
  }

  function setBusy(active: boolean) {
    if (busyRef.current === active) return;
    busyRef.current = active;
    onGestureRef.current?.(active);
  }

  function commit(nextZoom: number, nextPan: Point) {
    zoomRef.current = nextZoom;
    panRef.current = nextPan;
    if (!mounted.current) return;
    setZoom(nextZoom);
    setPan(nextPan);
    publishView(nextZoom, nextPan);
  }

  function zoomAt(clientX: number, clientY: number, factor: number) {
    const { w: fitW, h: fitH } = fitRef.current;
    const { w: viewW, h: viewH } = viewState.current;
    if (!fitW || !viewW) return;
    const z0 = zoomRef.current;
    const z1 = clamp(z0 * factor, MIN_ZOOM, MAX_ZOOM);
    const { sx, sy, ix, iy } = clientToImage(clientX, clientY);
    const panX = sx - viewW / 2 - (ix - fitW / 2) * z1;
    const panY = sy - viewH / 2 - (iy - fitH / 2) * z1;
    commit(z1, clampPan(panX, panY, z1, viewW, viewH, fitW, fitH));
  }

  zoomAtRef.current = zoomAt;
  commitRef.current = commit;

  useImperativeHandle(ref, () => ({
    zoomIn: () => zoomBy(viewEl.current, (x, y, factor) => zoomAtRef.current(x, y, factor), 1.35),
    zoomOut: () => zoomBy(viewEl.current, (x, y, factor) => zoomAtRef.current(x, y, factor), 1 / 1.35),
    fit: () => commitRef.current(1, { x: 0, y: 0 }),
  }), []);

  function hitLine(clientX: number, clientY: number): { band: Band; edge: Edge } | null {
    const located = clientToImage(clientX, clientY);
    if (!located.rect) return null;
    const x = located.sx;
    const y = located.sy;
    let best: { band: Band; edge: Edge; d: number } | null = null;
    const bands: Band[] = ["outer", "inner"];
    for (const band of bands) {
      const g = band === "outer" ? outerRef.current : innerRef.current;
      const segments: { edge: Edge; vertical: boolean; pos: number; a: number; b: number }[] = [
        { edge: "left", vertical: true, pos: g.left, a: g.top, b: g.bottom },
        { edge: "right", vertical: true, pos: g.right, a: g.top, b: g.bottom },
        { edge: "top", vertical: false, pos: g.top, a: g.left, b: g.right },
        { edge: "bottom", vertical: false, pos: g.bottom, a: g.left, b: g.right },
      ];
      for (const segment of segments) {
        if (segment.vertical) {
          const sx = screenOf(segment.pos, 0).x;
          const y1 = screenOf(0, segment.a).y;
          const y2 = screenOf(0, segment.b).y;
          if (y < Math.min(y1, y2) - 22 || y > Math.max(y1, y2) + 22) continue;
          const d = Math.abs(x - sx);
          if (d <= LINE_HIT && (!best || d < best.d)) best = { band, edge: segment.edge, d };
        } else {
          const sy = screenOf(0, segment.pos).y;
          const x1 = screenOf(segment.a, 0).x;
          const x2 = screenOf(segment.b, 0).x;
          if (x < Math.min(x1, x2) - 22 || x > Math.max(x1, x2) + 22) continue;
          const d = Math.abs(y - sy);
          if (d <= LINE_HIT && (!best || d < best.d)) best = { band, edge: segment.edge, d };
        }
      }
    }
    return best ? { band: best.band, edge: best.edge } : null;
  }

  function placeLoupe(clientX: number, clientY: number, band: Band, edge: Edge, focusX: number, focusY: number) {
    const rect = viewEl.current?.getBoundingClientRect();
    if (!rect) return;
    const boxW = LOUPE;
    const boxH = LOUPE + LOUPE_LABEL;
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    let left = sx - boxW / 2;
    let top = sy - boxH - 18;
    if (top < 8) top = sy + 20;
    left = clamp(left, 8, Math.max(8, rect.width - boxW - 8));
    top = clamp(top, 8, Math.max(8, rect.height - boxH - 8));
    setLoupe({ left, top, focusX, focusY, band, edge });
  }

  function applyMove(clientX: number, clientY: number, pointerId: number) {
    if (!mounted.current) return;
    const g = gesture.current;
    const { w: fitW, h: fitH } = fitRef.current;
    const { w: viewW, h: viewH } = viewState.current;
    if (!fitW || !viewW) return;

    if (g.kind === "pan" && g.id === pointerId) {
      const next = clampPan(
        g.panX + (clientX - g.sx),
        g.panY + (clientY - g.sy),
        zoomRef.current,
        viewW,
        viewH,
        fitW,
        fitH,
      );
      commit(zoomRef.current, next);
      return;
    }

    if (g.kind === "line" && g.id === pointerId) {
      const { ix, iy } = clientToImage(clientX, clientY);
      const finger = g.edge === "left" || g.edge === "right" ? (ix / fitW) * 100 : (iy / fitH) * 100;
      const desired = g.origin + (finger - g.finger);
      const next = clampGuide(g.band, g.edge, desired, outerRef.current, innerRef.current);
      if (next !== desired) {
        g.origin = next;
        g.finger = finger;
      }
      onMoveRef.current(g.band, g.edge, next);
      const focusX = g.edge === "left" || g.edge === "right" ? next : clamp((ix / fitW) * 100, 0, 100);
      const focusY = g.edge === "top" || g.edge === "bottom" ? next : clamp((iy / fitH) * 100, 0, 100);
      placeLoupe(clientX, clientY, g.band, g.edge, focusX, focusY);
      return;
    }

    if (g.kind === "pinch") {
      const pts = [...pointers.current.values()];
      if (pts.length < 2) return;
      const dist = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const z1 = clamp(g.zoom * (dist / g.dist), MIN_ZOOM, MAX_ZOOM);
      const rect = viewEl.current?.getBoundingClientRect();
      if (!rect) return;
      const sx = midX - rect.left;
      const sy = midY - rect.top;
      const panX = sx - viewW / 2 - (g.ix - fitW / 2) * z1;
      const panY = sy - viewH / 2 - (g.iy - fitH / 2) * z1;
      commit(z1, clampPan(panX, panY, z1, viewW, viewH, fitW, fitH));
    }
  }

  function schedule(clientX: number, clientY: number, pointerId: number) {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      applyMove(clientX, clientY, pointerId);
    });
  }

  function beginPinch() {
    const pts = [...pointers.current.values()];
    if (pts.length < 2) return;
    const dist = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
    const midX = (pts[0].x + pts[1].x) / 2;
    const midY = (pts[0].y + pts[1].y) / 2;
    const { ix, iy, fitW } = clientToImage(midX, midY);
    if (!fitW) return;
    gesture.current = { kind: "pinch", dist, zoom: zoomRef.current, ix, iy };
    setBusy(true);
    setLoupe(null);
    setCursor("grab");
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    onCanvasDownRef.current?.();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* Synthetic events used in checks cannot capture. */
    }
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size >= 2) {
      beginPinch();
      return;
    }
    const target = event.target instanceof Element ? event.target.closest("[data-band][data-edge]") : null;
    const fromHandle =
      target instanceof HTMLElement && target.dataset.band && target.dataset.edge
        ? { band: target.dataset.band as Band, edge: target.dataset.edge as Edge }
        : null;
    const hit = fromHandle ?? hitLine(event.clientX, event.clientY);
    if (hit) {
      const located = clientToImage(event.clientX, event.clientY);
      if (!located.fitW || !located.fitH) return;
      const guides = hit.band === "outer" ? outerRef.current : innerRef.current;
      const xPct = (located.ix / located.fitW) * 100;
      const yPct = (located.iy / located.fitH) * 100;
      const finger = hit.edge === "left" || hit.edge === "right" ? xPct : yPct;
      gesture.current = {
        kind: "line",
        id: event.pointerId,
        band: hit.band,
        edge: hit.edge,
        origin: guides[hit.edge],
        finger,
      };
      setActive(hit);
      setCursor(hit.edge === "left" || hit.edge === "right" ? "col-resize" : "row-resize");
      if (target instanceof HTMLElement) target.focus();
      const focusX = hit.edge === "left" || hit.edge === "right" ? guides[hit.edge] : clamp(xPct, 0, 100);
      const focusY = hit.edge === "top" || hit.edge === "bottom" ? guides[hit.edge] : clamp(yPct, 0, 100);
      placeLoupe(event.clientX, event.clientY, hit.band, hit.edge, focusX, focusY);
      setBusy(true);
      return;
    }
    gesture.current = {
      kind: "pan",
      id: event.pointerId,
      sx: event.clientX,
      sy: event.clientY,
      panX: panRef.current.x,
      panY: panRef.current.y,
    };
    setCursor("grabbing");
    setLoupe(null);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const known = pointers.current.get(event.pointerId);
    if (known) {
      known.x = event.clientX;
      known.y = event.clientY;
    }
    if (gesture.current.kind === "idle") {
      const hit = hitLine(event.clientX, event.clientY);
      const next = hit
        ? hit.edge === "left" || hit.edge === "right"
          ? "col-resize"
          : "row-resize"
        : "grab";
      if (next !== cursorRef.current) {
        cursorRef.current = next;
        setCursor(next);
      }
      return;
    }
    schedule(event.clientX, event.clientY, event.pointerId);
  }

  function endPointer(event: React.PointerEvent<HTMLDivElement>) {
    if (raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }
    if (pointers.current.has(event.pointerId) && gesture.current.kind !== "idle") {
      applyMove(event.clientX, event.clientY, event.pointerId);
    }
    pointers.current.delete(event.pointerId);
    const wasPinch = gesture.current.kind === "pinch";
    if (wasPinch || (gesture.current.kind !== "idle" && "id" in gesture.current && gesture.current.id === event.pointerId)) {
      gesture.current = { kind: "idle" };
      setBusy(false);
      setLoupe(null);
      setCursor("grab");
      cursorRef.current = "grab";
    }
    if (wasPinch) pointers.current.clear();
  }

  function nudge(band: Band, edge: Edge, delta: number) {
    const g = band === "outer" ? outerRef.current : innerRef.current;
    onMoveRef.current(band, edge, g[edge] + delta);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, band: Band, edge: Edge) {
    const step = event.shiftKey ? 1 : 0.1;
    let delta = 0;
    if (edge === "left" || edge === "right") {
      if (event.key === "ArrowLeft") delta = -step;
      if (event.key === "ArrowRight") delta = step;
    } else {
      if (event.key === "ArrowUp") delta = -step;
      if (event.key === "ArrowDown") delta = step;
    }
    if (!delta) return;
    event.preventDefault();
    nudge(band, edge, delta);
    setActive({ band, edge });
  }

  const ready = fit.w > 0 && fit.h > 0;
  const photoTL = ready ? screenPoint(0, 0, view, fit, pan, zoom) : { x: 0, y: 0 };
  const photoBR = ready ? screenPoint(100, 100, view, fit, pan, zoom) : { x: 0, y: 0 };

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col">
      <div className="safe-top shrink-0" aria-hidden>
        <div className="h-11" />
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          ref={viewEl}
          className="stage pointer-events-auto absolute inset-0 overflow-hidden bg-bg"
          style={{ cursor }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onContextMenu={(event) => event.preventDefault()}
        >
          {ready ? (
            <div
              className="absolute"
              style={{
                width: fit.w,
                height: fit.h,
                left: (view.w - fit.w) / 2,
                top: (view.h - fit.h) / 2,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
            >
              <div className="relative h-full w-full">
                <img
                  src={url}
                  alt=""
                  draggable={false}
                  className="pointer-events-none h-full w-full select-none"
                  style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "center center" }}
                />
                {reliefUrl && reliefOpacity > 0 ? (
                  <img
                    src={reliefUrl}
                    alt=""
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full select-none"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      transformOrigin: "center center",
                      opacity: reliefOpacity,
                      mixBlendMode: "overlay",
                    }}
                  />
                ) : null}
              </div>
            </div>
          ) : null}

          {ready ? (
            <>
              <div
                className="pointer-events-none absolute border border-border"
                style={{
                  left: photoTL.x,
                  top: photoTL.y,
                  width: Math.max(0, photoBR.x - photoTL.x),
                  height: Math.max(0, photoBR.y - photoTL.y),
                }}
              />
              <ScreenGuides view={view} fit={fit} pan={pan} zoom={zoom} outer={outer} inner={inner} focus={focus} />
              <Handles
                view={view}
                fit={fit}
                pan={pan}
                zoom={zoom}
                outer={outer}
                inner={inner}
                active={active}
                focus={focus}
                onKeyDown={onKeyDown}
              />
            </>
          ) : null}

          {loupe ? (
            <Loupe
              url={url}
              reliefUrl={reliefUrl}
              reliefOpacity={reliefOpacity}
              naturalW={naturalW}
              naturalH={naturalH}
              outer={outer}
              inner={inner}
              rotation={rotation}
              state={loupe}
            />
          ) : null}
        </div>
      </div>
      <div className="safe-bottom shrink-0" aria-hidden>
        <div className="h-14" />
      </div>
    </div>
  );
});

export function RotateNudge({ dir, onNudge }: { dir: -1 | 1; onNudge: (delta: number) => void }) {
  const repeat = useRef<number | null>(null);
  const delay = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (delay.current != null) window.clearTimeout(delay.current);
      if (repeat.current != null) window.clearInterval(repeat.current);
    };
  }, []);

  function stop() {
    if (delay.current != null) window.clearTimeout(delay.current);
    if (repeat.current != null) window.clearInterval(repeat.current);
    delay.current = null;
    repeat.current = null;
  }

  function start(event: React.PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    onNudge(dir * 0.001);
    let ticks = 0;
    delay.current = window.setTimeout(() => {
      repeat.current = window.setInterval(() => {
        ticks += 1;
        const size = ticks < 12 ? 0.001 : ticks < 28 ? 0.01 : 0.1;
        onNudge(dir * size);
      }, 50);
    }, 280);
  }

  return (
    <button
      type="button"
      aria-label={dir < 0 ? "Rotate left 0.001 degrees" : "Rotate right 0.001 degrees"}
      className="grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-surface-2 text-fg"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      {dir < 0 ? <RotateCcw className="size-5" /> : <RotateCw className="size-5" />}
    </button>
  );
}

function zoomBy(
  el: HTMLDivElement | null,
  zoomAt: (clientX: number, clientY: number, factor: number) => void,
  factor: number,
) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, factor);
}

function fitSize(naturalW: number, naturalH: number, viewW: number, viewH: number) {
  if (!naturalW || !naturalH || !viewW || !viewH) return { w: 0, h: 0 };
  const pad = 22;
  const scale = Math.min((viewW - pad * 2) / naturalW, (viewH - pad * 2) / naturalH);
  if (scale <= 0) return { w: viewW, h: viewH };
  return { w: naturalW * scale, h: naturalH * scale };
}

function screenPoint(
  xPct: number,
  yPct: number,
  view: { w: number; h: number },
  fit: { w: number; h: number },
  pan: Point,
  zoom: number,
) {
  const ix = (xPct / 100) * fit.w;
  const iy = (yPct / 100) * fit.h;
  return {
    x: view.w / 2 + pan.x + (ix - fit.w / 2) * zoom,
    y: view.h / 2 + pan.y + (iy - fit.h / 2) * zoom,
  };
}

function rectBox(
  guides: Guides,
  view: { w: number; h: number },
  fit: { w: number; h: number },
  pan: Point,
  zoom: number,
) {
  const a = screenPoint(guides.left, guides.top, view, fit, pan, zoom);
  const b = screenPoint(guides.right, guides.bottom, view, fit, pan, zoom);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
}

function ScreenGuides({
  view,
  fit,
  pan,
  zoom,
  outer,
  inner,
  focus = null,
}: {
  view: { w: number; h: number };
  fit: { w: number; h: number };
  pan: Point;
  zoom: number;
  outer: Guides;
  inner: Guides;
  focus?: { band: Band; edge: Edge } | null;
}) {
  const o = rectBox(outer, view, fit, pan, zoom);
  const i = rectBox(inner, view, fit, pan, zoom);
  const focusBox = focus ? rectBox(focus.band === "outer" ? outer : inner, view, fit, pan, zoom) : null;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <path
        fill="var(--color-primary)"
        fillOpacity={0.12}
        fillRule="evenodd"
        d={`M ${o.x} ${o.y} H ${o.x + o.w} V ${o.y + o.h} H ${o.x} Z M ${i.x} ${i.y} H ${i.x + i.w} V ${i.y + i.h} H ${i.x} Z`}
      />
      <rect x={o.x} y={o.y} width={o.w} height={o.h} fill="none" stroke="var(--color-primary)" strokeWidth={2.5} />
      <rect
        x={i.x}
        y={i.y}
        width={i.w}
        height={i.h}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={2}
        strokeDasharray="7 5"
      />
      {focus && focusBox ? <path d={edgePath(focusBox, focus.edge)} fill="none" stroke="#ffffff" strokeWidth={5} /> : null}
    </svg>
  );
}

function edgePath(box: { x: number; y: number; w: number; h: number }, edge: Edge) {
  if (edge === "top") return `M ${box.x} ${box.y} H ${box.x + box.w}`;
  if (edge === "bottom") return `M ${box.x} ${box.y + box.h} H ${box.x + box.w}`;
  if (edge === "left") return `M ${box.x} ${box.y} V ${box.y + box.h}`;
  return `M ${box.x + box.w} ${box.y} V ${box.y + box.h}`;
}

function handleAnchor(band: Band, edge: Edge, outer: Guides, inner: Guides) {
  const g = band === "outer" ? outer : inner;
  const t = band === "outer" ? 0.3 : 0.7;
  if (edge === "left" || edge === "right") {
    return { x: g[edge], y: g.top + (g.bottom - g.top) * t };
  }
  return { x: g.left + (g.right - g.left) * t, y: g[edge] };
}

function Handles({
  view,
  fit,
  pan,
  zoom,
  outer,
  inner,
  active,
  focus = null,
  onKeyDown,
}: {
  view: { w: number; h: number };
  fit: { w: number; h: number };
  pan: Point;
  zoom: number;
  outer: Guides;
  inner: Guides;
  active: { band: Band; edge: Edge } | null;
  focus?: { band: Band; edge: Edge } | null;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>, band: Band, edge: Edge) => void;
}) {
  const items: { band: Band; edge: Edge }[] = [];
  for (const band of ["outer", "inner"] as const) {
    for (const edge of ["left", "right", "top", "bottom"] as const) {
      items.push({ band, edge });
    }
  }
  return (
    <>
      {items.map(({ band, edge }) => {
        const anchor = handleAnchor(band, edge, outer, inner);
        const at = screenPoint(anchor.x, anchor.y, view, fit, pan, zoom);
        const selected = active
          ? active.band === band && active.edge === edge
          : focus?.band === band && focus.edge === edge;
        const value = (band === "outer" ? outer : inner)[edge];
        return (
          <button
            key={`${band}-${edge}`}
            type="button"
            role="slider"
            aria-label={edgeLabel(band, edge)}
            aria-orientation={edge === "left" || edge === "right" ? "horizontal" : "vertical"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(value * 10) / 10}
            aria-valuetext={`${value.toFixed(1)} percent across the photo`}
            data-band={band}
            data-edge={edge}
            className="absolute z-10 size-11 -translate-x-1/2 -translate-y-1/2 touch-none"
            style={{ left: at.x, top: at.y }}
            onKeyDown={(event) => onKeyDown(event, band, edge)}
          >
            <span
              className={cn(
                "absolute top-1/2 left-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm",
                band === "outer" ? "bg-primary" : "border-2 border-primary bg-bg",
                selected && "ring-2 ring-primary ring-offset-2 ring-offset-bg",
              )}
            />
          </button>
        );
      })}
    </>
  );
}

function Loupe({
  url,
  reliefUrl,
  reliefOpacity,
  naturalW,
  naturalH,
  outer,
  inner,
  rotation,
  state,
}: {
  url: string;
  reliefUrl: string | null;
  reliefOpacity: number;
  naturalW: number;
  naturalH: number;
  outer: Guides;
  inner: Guides;
  rotation: number;
  state: LoupeState;
}) {
  const crop = naturalW * 0.1;
  const scale = LOUPE / crop;
  const layoutX = (state.focusX / 100) * naturalW;
  const layoutY = (state.focusY / 100) * naturalH;
  const stroke = (2 * crop) / LOUPE;
  return (
    <div
      className="pointer-events-none absolute z-30"
      style={{ left: state.left, top: state.top, width: LOUPE }}
    >
      <div className="flex h-5 items-center justify-center font-mono text-xs text-primary">
        {edgeLabel(state.band, state.edge)}
      </div>
      <div
        className="loupe-shadow relative overflow-hidden rounded-full border-2 border-primary bg-bg"
        style={{ height: LOUPE }}
      >
        <img
          src={url}
          alt=""
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            width: naturalW * scale,
            height: naturalH * scale,
            left: LOUPE / 2 - layoutX * scale,
            top: LOUPE / 2 - layoutY * scale,
            transform: `rotate(${rotation}deg)`,
            transformOrigin: "center center",
          }}
        />
        {reliefUrl && reliefOpacity > 0 ? (
          <img
            src={reliefUrl}
            alt=""
            draggable={false}
            className="absolute max-w-none select-none"
            style={{
              width: naturalW * scale,
              height: naturalH * scale,
              left: LOUPE / 2 - layoutX * scale,
              top: LOUPE / 2 - layoutY * scale,
              transform: `rotate(${rotation}deg)`,
              transformOrigin: "center center",
              opacity: reliefOpacity,
              mixBlendMode: "overlay",
            }}
          />
        ) : null}
        <svg className="absolute inset-0 h-full w-full" viewBox={`${layoutX - crop / 2} ${layoutY - crop / 2} ${crop} ${crop}`}>
          <GuideStroke guides={outer} nw={naturalW} nh={naturalH} stroke={stroke} dashed={false} heavy={state.band === "outer"} />
          <GuideStroke guides={inner} nw={naturalW} nh={naturalH} stroke={stroke} dashed heavy={state.band === "inner"} />
        </svg>
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-primary" />
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-primary" />
      </div>
    </div>
  );
}

function GuideStroke({
  guides,
  nw,
  nh,
  stroke,
  dashed,
  heavy,
}: {
  guides: Guides;
  nw: number;
  nh: number;
  stroke: number;
  dashed: boolean;
  heavy: boolean;
}) {
  const x = (guides.left / 100) * nw;
  const y = (guides.top / 100) * nh;
  const w = ((guides.right - guides.left) / 100) * nw;
  const h = ((guides.bottom - guides.top) / 100) * nh;
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill="none"
      stroke="var(--color-primary)"
      strokeWidth={heavy ? stroke * 1.4 : stroke}
      strokeDasharray={dashed ? `${stroke * 3} ${stroke * 2}` : undefined}
      opacity={heavy ? 1 : 0.7}
    />
  );
}
